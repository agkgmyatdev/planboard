import assert from "node:assert/strict";
import { test } from "node:test";

// Force isolated settings before loading application modules.
Object.assign(process.env, {
    NODE_ENV: "test",
    APP_ENV: "test",
    TRUST_PROXY_HOPS: "0",
    CLIENT_URL: "http://localhost:5173",
    DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
    FIREBASE_PROJECT_ID: "demo-planboard-tests",
    ACCOUNT_DELETION_ENABLED: "false",
});

// Load application modules after configuring the test environment.
const { prisma } = await import("../src/lib/db/prisma.ts");

const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

const { processAccountDeletionBatch } =
    await import("../src/workers/accountDeletionWorker.ts");

const { deleteAccount } = await import("../src/services/user/deleteAccount.ts");

// Mock every database and Firebase operation used by the batch.
function setup(t, { claimed = true, user = null, error = null } = {}) {
    const firebaseUid = "test-uid";

    prisma.accountDeletion.findMany = t.mock.fn(async () => [
        {
            firebaseUid,
            attemptCount: 0,
        },
    ]);

    const update = t.mock.fn(async () => ({
        count: Number(claimed),
    }));

    prisma.accountDeletion.updateMany = update;

    prisma.user.findUnique = t.mock.fn(async () => user);

    const remove = t.mock.method(firebaseAdminAuth, "deleteUser", async () => {
        if (error) throw error;
    });

    return {
        firebaseUid,
        update,
        remove,
    };
}

// Verify successful account deletion.
test("completes a successfully claimed request", async (t) => {
    const { firebaseUid, update, remove } = setup(t);

    await processAccountDeletionBatch();

    assert.equal(remove.mock.callCount(), 1);

    assert.deepEqual(remove.mock.calls[0].arguments, [firebaseUid]);

    assert.equal(update.mock.callCount(), 2);

    assert.equal(update.mock.calls[1].arguments[0].where.attemptCount, 1);

    assert.ok(
        update.mock.calls[1].arguments[0].data.completedAt instanceof Date,
    );
});

// Skip requests already claimed by another worker.
test("skips an unclaimed request", async (t) => {
    const { update, remove } = setup(t, {
        claimed: false,
    });

    await processAccountDeletionBatch();

    assert.equal(update.mock.callCount(), 1);

    assert.equal(remove.mock.callCount(), 0);
});

// Treat an already missing Firebase account as completed.
test("accepts an already missing Firebase account", async (t) => {
    const { update } = setup(t, {
        error: {
            code: "auth/user-not-found",
        },
    });

    await processAccountDeletionBatch();

    assert.ok(
        update.mock.calls[1].arguments[0].data.completedAt instanceof Date,
    );
});

// Preserve the request when Firebase deletion fails.
test("schedules a retry when Firebase fails", async (t) => {
    const { update } = setup(t, {
        error: new Error("Network failure"),
    });

    await processAccountDeletionBatch();

    const retry = update.mock.calls[1].arguments[0];

    assert.equal(retry.where.attemptCount, 1);

    assert.ok(retry.data.nextAttemptAt.getTime() > Date.now());

    assert.equal(retry.data.completedAt, undefined);
});

// Never delete Firebase authentication while local data remains.
test("never deletes Firebase while local user exists", async (t) => {
    const { update, remove } = setup(t, {
        user: {
            id: "local-user",
        },
    });

    await processAccountDeletionBatch();

    assert.equal(remove.mock.callCount(), 0);

    assert.ok(
        update.mock.calls[1].arguments[0].data.nextAttemptAt instanceof Date,
    );
});

// Replace the database transaction with an in-memory test double.
function mockTransaction(t, { existing = null, foreign = null } = {}) {
    const events = [];

    const record = {
        requestedAt: new Date(),
        completedAt: null,
    };

    const tx = {
        // Simulate acquiring the database lock.
        $queryRaw: async () => {},

        accountDeletion: {
            findUnique: async () => existing,

            create: async () => {
                events.push("record");

                return record;
            },
        },

        user: {
            findUnique: async () => ({
                id: "local-user",
            }),

            delete: async (args) => {
                events.push("delete");

                assert.deepEqual(args.where, {
                    id: "local-user",
                    firebaseUid: "test-uid",
                });
            },
        },

        task: {
            findFirst: async () => foreign,
        },
    };

    prisma.$transaction = t.mock.fn(async (callback, options) => {
        // Keep transaction limits finite without changing lock isolation.
        assert.deepEqual(options, {
            isolationLevel: "ReadCommitted",
            maxWait: 5_000,
            timeout: 15_000,
        });

        // Execute the operation with the mocked transaction.
        return callback(tx);
    });

    return { events };
}

// Ensure the deletion request is recorded before removing local data.
test("records request before deleting only the target user", async (t) => {
    const { events } = mockTransaction(t);

    const result = await deleteAccount("test-uid");

    assert.equal(result.status, "pending");

    assert.deepEqual(events, ["record", "delete"]);
});

// Reuse existing requests without deleting data again.
test("reuses a pending request without deleting again", async (t) => {
    const { events } = mockTransaction(t, {
        existing: {
            requestedAt: new Date(),
            completedAt: null,
        },
    });

    const result = await deleteAccount("test-uid");

    assert.equal(result.status, "pending");

    assert.deepEqual(events, []);
});

// Protect data when inconsistent task ownership is detected.
test("rejects conflicting task ownership without deleting", async (t) => {
    const { events } = mockTransaction(t, {
        foreign: {
            id: "foreign-task",
        },
    });

    await assert.rejects(
        deleteAccount("test-uid"),
        /Account data integrity conflict/,
    );

    assert.deepEqual(events, []);
});
