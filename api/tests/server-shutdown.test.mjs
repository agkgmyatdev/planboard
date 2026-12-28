import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";

// Use synthetic settings for all shutdown tests.
const testEnv = {
    NODE_ENV: "test",
    APP_ENV: "test",
    CLIENT_URL: "http://localhost:5173",
    DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
    FIREBASE_PROJECT_ID: "demo-planboard-shutdown-tests",
    ACCOUNT_DELETION_ENABLED: "false",
    TRUST_PROXY_HOPS: "0",
};

Object.assign(process.env, testEnv);

const { prisma } = await import("../src/lib/db/prisma.ts");

const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

const { startAccountDeletionWorker } =
    await import("../src/workers/accountDeletionWorker.ts");

// Test 1: Wait for claimed work and skip subsequent jobs.
test("drains the current deletion job and skips unclaimed jobs", async (t) => {
    const started = Promise.withResolvers();

    const release = Promise.withResolvers();

    prisma.accountDeletion.findMany = t.mock.fn(async () => [
        {
            firebaseUid: "test-first",
            attemptCount: 0,
        },
        {
            firebaseUid: "test-second",
            attemptCount: 0,
        },
    ]);

    const update = t.mock.fn(async () => ({
        count: 1,
    }));

    prisma.accountDeletion.updateMany = update;

    prisma.user.findUnique = t.mock.fn(async () => null);

    const remove = t.mock.method(firebaseAdminAuth, "deleteUser", async () => {
        started.resolve();

        await release.promise;
    });

    const stop = startAccountDeletionWorker();

    // Clean up even when an assertion fails.
    t.after(async () => {
        release.resolve();

        await stop();
    });

    await started.promise;

    let finished = false;

    const firstStop = stop().then(() => {
        finished = true;
    });

    const secondStop = stop();

    await Promise.resolve();

    assert.equal(finished, false);

    assert.equal(update.mock.callCount(), 1);

    // Allow the claimed deletion job to finish.
    release.resolve();

    await Promise.all([firstStop, secondStop]);

    assert.equal(finished, true);

    assert.equal(remove.mock.callCount(), 1);

    assert.equal(update.mock.callCount(), 2);

    assert.ok(
        update.mock.calls[1].arguments[0].data.completedAt instanceof Date,
    );
});

// Select an available local port for the child process.
async function getAvailablePort() {
    const probe = createServer();

    probe.listen(0, "127.0.0.1");

    await once(probe, "listening");

    const { port } = probe.address();

    await new Promise((resolve, reject) =>
        probe.close((error) => (error ? reject(error) : resolve())),
    );

    return port;
}

// Test 2: Verify the actual server shutdown lifecycle.
test(
    "handles SIGTERM and drains requests and worker before disconnecting Prisma",
    {
        timeout: 10_000,
    },
    async (t) => {
        const port = await getAvailablePort();

        // Configure mocked services inside a separate process.
        const source = `
            const { prisma } = await import(
                "./src/lib/db/prisma.ts"
            );

            const { firebaseAdminAuth } = await import(
                "./src/lib/firebase-admin.ts"
            );

            const workerRelease = Promise.withResolvers();

            const requestRelease = Promise.withResolvers();

            process.on("message", (message) => {
                if (message === "release-worker") {
                    workerRelease.resolve();
                }

                if (message === "release-request") {
                    requestRelease.resolve();
                    process.disconnect();
                }
            });

            const originalLog = console.log;

            console.log = (...args) => {
                originalLog(...args);

                if (
                    String(args[0]).startsWith(
                        "Shutdown started:",
                    )
                ) {
                    process.send("shutdown-started");
                }
            };

            prisma.accountDeletion.findMany = async () => {
                console.log("TEST_WORKER_STARTED");

                process.send("worker-started");

                await workerRelease.promise;

                console.log("TEST_WORKER_FINISHED");

                process.send("worker-finished");

                return [];
            };

            // Simulate verified Firebase authentication.
            firebaseAdminAuth.verifyIdToken = async () => ({
                uid: "test-uid",
                email: "test@example.invalid",
                email_verified: true,
                firebase: {
                    sign_in_provider: "password",
                },
            });

            // Mock the direct account lookup used by protected GET requests.
            prisma.$queryRaw = async () => [{
                id: "00000000-0000-4000-8000-000000000001",
                name: "Test User",
                email: "test@example.invalid",
                avatarUrl: null,
                deletionRequested: false,
            }];

            // Fail if a read starts an unnecessary interactive transaction.
            prisma.$transaction = async () => {
                throw new Error("Unexpected account transaction");
            };

            // Hold a database-backed HTTP request open.
            prisma.project.findMany = async () => {
                process.send("request-started");

                await requestRelease.promise;

                console.log("TEST_REQUEST_FINISHED");

                return [];
            };

            // Track when Prisma is disconnected.
            prisma.$disconnect = async () => {
                console.log("TEST_DB_DISCONNECTED");
            };

            await import("./src/server.ts");
        `;

        // Launch the real server entry point.
        const child = spawn(
            process.execPath,
            ["--import", "tsx", "--input-type=module", "--eval", source],
            {
                env: {
                    ...process.env,
                    ...testEnv,
                    PORT: String(port),
                    ACCOUNT_DELETION_ENABLED: "true",
                },

                stdio: ["ignore", "pipe", "pipe", "ipc"],
            },
        );

        let output = "";

        child.stdout.on("data", (chunk) => {
            output += chunk;
        });

        child.stderr.on("data", (chunk) => {
            output += chunk;
        });

        const closed = once(child, "close");

        // Prevent child processes from surviving failed tests.
        t.after(() => {
            if (child.exitCode === null && child.signalCode === null) {
                child.kill("SIGKILL");
            }
        });

        // Wait for the deletion worker.
        const [started] = await once(child, "message");

        assert.equal(started, "worker-started");

        // Start a real authenticated HTTP request.
        const requestStarted = once(child, "message");

        const pendingRequest = fetch(`http://127.0.0.1:${port}/api/projects`, {
            headers: {
                Authorization: "Bearer test-token",
            },
        });

        assert.equal((await requestStarted)[0], "request-started");

        // Request graceful shutdown.
        const shutdownStarted = once(child, "message");

        child.kill("SIGTERM");

        assert.equal((await shutdownStarted)[0], "shutdown-started");

        // Prisma must not disconnect during active work.
        assert.ok(!output.includes("TEST_DB_DISCONNECTED"));

        // A repeated signal must not start another shutdown.
        child.kill("SIGTERM");

        // Finish the worker first.
        const workerFinished = once(child, "message");

        child.send("release-worker");

        assert.equal((await workerFinished)[0], "worker-finished");

        // Prisma must remain available until the request finishes.
        assert.ok(!output.includes("TEST_DB_DISCONNECTED"));

        child.send("release-request");

        const response = await pendingRequest;

        assert.equal(response.status, 200);

        assert.deepEqual(await response.json(), {
            projects: [],
        });

        const [code, signal] = await closed;

        assert.equal(code, 0, output);

        assert.equal(signal, null);

        // Verify resource cleanup ordering.
        const finished = output.indexOf("TEST_WORKER_FINISHED");

        const requestFinished = output.indexOf("TEST_REQUEST_FINISHED");

        const disconnected = output.indexOf("TEST_DB_DISCONNECTED");

        assert.ok(finished >= 0 && disconnected > finished, output);

        assert.ok(
            requestFinished >= 0 && disconnected > requestFinished,
            output,
        );

        assert.equal(output.match(/Shutdown started:/g)?.length, 1);

        assert.match(output, /Graceful shutdown completed/);
    },
);
