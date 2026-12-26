import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

// Configure a test-only environment before importing modules.
Object.assign(process.env, {
    NODE_ENV: "test",
    APP_ENV: "test",
    TRUST_PROXY_HOPS: "0",
    CLIENT_URL: "http://localhost:5173",
    DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
    FIREBASE_PROJECT_ID: "demo-planboard-security-tests",
    ACCOUNT_DELETION_ENABLED: "false",
});

// Load application modules after configuring the environment.
const { prisma } = await import("../src/lib/db/prisma.ts");

const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

const { app } = await import("../src/app.ts");

// Create fictional test identities.
const userA = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "User A",
    email: "a@example.invalid",
    avatarUrl: null,
};

const userB = {
    id: "00000000-0000-4000-8000-000000000002",
    name: "User B",
    email: "b@example.invalid",
    avatarUrl: null,
};

// Create fictional projects belonging to different users.
const projects = [
    {
        id: "00000000-0000-4000-8000-000000000011",
        userId: userA.id,
        name: "First project",
    },
    {
        id: "00000000-0000-4000-8000-000000000012",
        userId: userA.id,
        name: "Second project",
    },
    {
        id: "00000000-0000-4000-8000-000000000013",
        userId: userB.id,
        name: "Private project",
    },
];

// Define a valid UUID that does not belong to any project.
const missingId = "00000000-0000-4000-8000-000000000099";

// Track project lookup conditions.
const lookups = [];

// Store the temporary server and its address.
let server;
let baseUrl;

// Configure mocked services before running tests.
before(async () => {
    // Stub Firebase verification without issuing real tokens.
    firebaseAdminAuth.verifyIdToken = async (token, checkRevoked) => {
        // Ensure token revocation checking remains enabled.
        assert.equal(checkRevoked, true);

        // Simulate a revoked authentication token.
        if (token === "revoked") {
            throw Object.assign(new Error("Revoked token"), {
                code: "auth/id-token-revoked",
            });
        }

        // Reject unsupported synthetic tokens.
        if (!["user-a", "user-b", "unverified"].includes(token)) {
            throw Object.assign(new Error("Invalid token"), {
                code: "auth/invalid-id-token",
            });
        }

        // Resolve the corresponding test identity.
        const user = token === "user-b" ? userB : userA;

        // Return a simulated decoded Firebase ID token.
        return {
            uid: token === "user-b" ? "uid-b" : "uid-a",

            email: user.email,

            email_verified: token !== "unverified",

            // Simulate recent Firebase authentication.
            auth_time: Math.floor(Date.now() / 1000),

            firebase: {
                sign_in_provider: "password",
            },
        };
    };

    // Share the account lookup mock between read and locked paths.
    const lookupAccount = async (strings, ...values) => {
        assert.match(strings.join(""), /FROM "account_deletions"/);

        assert.equal(values.length, 2);

        assert.equal(values[0], values[1]);

        const user = values[0] === "uid-b" ? userB : userA;

        return [{ ...user, deletionRequested: false }];
    };

    prisma.$queryRaw = lookupAccount;

    // Preserve the locked account synchronization path.
    prisma.$transaction = async (operation) =>
        operation({
            $queryRaw: async (strings, ...values) => {
                if (strings.join("").includes("pg_advisory_xact_lock")) {
                    return [];
                }

                return lookupAccount(strings, ...values);
            },
        });

    // Simulate filtering by the supplied project ID and owner.
    const findProject = async ({ where }) => {
        // Record lookup conditions for security assertions.
        lookups.push(where);

        const project = projects.find(
            (item) =>
                item.userId === where.userId &&
                (where.id === undefined || where.id === item.id),
        );

        // Return only the expected public fields.
        return project
            ? {
                    id: project.id,
                    name: project.name,
                }
            : null;
    };

    // Mock the legacy project lookup method.
    prisma.project.findFirst = findProject;

    // Require a unique project ID for the current lookup method.
    prisma.project.findUnique = async (args) => {
        assert.ok(args.where.id, "A unique project ID is required");

        return findProject(args);
    };

    // Return only projects belonging to the authenticated owner.
    prisma.project.findMany = async ({ where }) =>
        projects
            .filter((item) => item.userId === where.userId)
            .map(({ id, name }) => ({
                id,
                name,
            }));

    // Mock task list queries.
    prisma.task.findMany = async () => [];

    // Start a temporary local HTTP server.
    server = app.listen(0, "127.0.0.1");

    // Wait until the temporary server is ready.
    await once(server, "listening");

    // Resolve the dynamically assigned server address.
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Clean up resources after all tests finish.
after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    }
});

// Send requests using synthetic authentication credentials.
function request(path, token = "user-a") {
    return fetch(`${baseUrl}${path}`, {
        headers: token
            ? {
                    Authorization: `Bearer ${token}`,
                }
            : {},
    });
}

// Verify that HTTP caching is disabled.
function assertNoStore(response) {
    assert.equal(response.headers.get("cache-control"), "no-store");
}

// Verify that a real GET request uses the direct account lookup.
test("uses the read fast path for protected GET requests", async (t) => {
    const originalRead = prisma.$queryRaw;

    const read = mockPrismaMethod(t, prisma, "$queryRaw", originalRead);

    const transaction = mockPrismaMethod(
        t,
        prisma,
        "$transaction",
        async () => {
            assert.fail("Existing account reads must not open a transaction");
        },
    );

    const response = await request("/api/projects");

    assert.equal(response.status, 200);

    await response.json();

    assert.equal(read.mock.callCount(), 1);

    assert.equal(transaction.mock.callCount(), 0);
});

// Verify that write routes still use the original locked path.
test("retains the locked account path for protected writes", async (t) => {
    const originalTransaction = prisma.$transaction;

    const transaction = mockPrismaMethod(
        t,
        prisma,
        "$transaction",
        originalTransaction,
    );

    const read = mockPrismaMethod(t, prisma, "$queryRaw", async () => {
        assert.fail("Write routes must not use the direct account lookup");
    });

    // Invalid input prevents an actual project write.
    const response = await writeRequest("/api/projects", "POST", {});

    assert.equal(response.status, 400);

    await response.json();

    assert.equal(read.mock.callCount(), 0);

    assert.equal(transaction.mock.callCount(), 1);
});

// Test 1: Return the exact requested project.
test("returns the exact requested project owned by the user", async () => {
    const project = projects[1];

    const response = await request(`/api/projects/${project.id}`);

    assert.equal(response.status, 200);

    // Ensure both project ID and ownership are checked.
    assert.deepEqual(lookups.at(-1), {
        id: project.id,
        userId: userA.id,
    });

    // Verify that the requested project is returned.
    assert.equal((await response.json()).project.id, project.id);

    assertNoStore(response);
});

// Test 2: Deny access to another user's project.
test("denies access to a project belonging to another user", async () => {
    const response = await request(`/api/projects/${projects[2].id}`);

    assert.equal(response.status, 404);

    // Ensure the lookup uses the authenticated user's ID.
    assert.deepEqual(lookups.at(-1), {
        id: projects[2].id,
        userId: userA.id,
    });

    assertNoStore(response);
});

// Test 3: Return 404 when a project does not exist.
test("returns 404 for a missing project", async () => {
    const response = await request(`/api/projects/${missingId}`);

    assert.equal(response.status, 404);

    assertNoStore(response);
});

// Test 4: Reject malformed project IDs.
test("rejects malformed project IDs before the project lookup", async () => {
    const count = lookups.length;

    const response = await request("/api/projects/not-a-uuid");

    assert.equal(response.status, 400);

    // Ensure that no project lookup was performed.
    assert.equal(lookups.length, count);

    assertNoStore(response);
});

// Test 5: Reject unauthenticated requests.
test("denies requests without credentials", async () => {
    const response = await request("/api/projects", null);

    assert.equal(response.status, 401);

    assertNoStore(response);
});

// Test 6: Reject invalid and revoked authentication tokens.
test("rejects invalid or revoked tokens", async () => {
    for (const token of ["invalid", "revoked"]) {
        const response = await request("/api/projects", token);

        assert.equal(response.status, 401);

        assertNoStore(response);
    }
});

// Test 7: Require a verified email address.
test("rejects unverified accounts", async () => {
    const response = await request("/api/projects", "unverified");

    assert.equal(response.status, 403);

    assertNoStore(response);
});

// Test 8: Scope project lists to the authenticated user.
test("scopes project lists to the authenticated user", async () => {
    const response = await request("/api/projects", "user-b");

    assert.equal(response.status, 200);

    // Ensure only User B's project is returned.
    assert.deepEqual((await response.json()).projects, [
        {
            id: projects[2].id,
            name: projects[2].name,
        },
    ]);

    assertNoStore(response);
});

// Test 9: Prevent HTTP caching of private responses.
test("prevents HTTP caching of private API responses", async () => {
    const paths = ["/api/auth/me", "/api/projects", "/api/tasks"];

    for (const path of paths) {
        const response = await request(path);

        assert.equal(response.status, 200);

        assertNoStore(response);
    }
});

// Test 10: Reject malformed JSON without exposing its contents.
test("sanitizes malformed JSON errors", async () => {
    const response = await fetch(`${baseUrl}/api/projects`, {
        method: "POST",

        headers: {
            Authorization: "Bearer user-a",
            "Content-Type": "application/json",
        },

        body: '{"name":"private-test-marker",',
    });

    assert.equal(response.status, 400);

    assert.deepEqual(await response.json(), {
        message: "Invalid request body",
    });

    assertNoStore(response);
});

// Test 11: Preserve the request body-size limit.
test("sanitizes oversized request errors", async () => {
    const response = await fetch(`${baseUrl}/api/projects`, {
        method: "POST",

        headers: {
            Authorization: "Bearer user-a",
            "Content-Type": "application/json",
        },

        body: JSON.stringify({
            name: "a".repeat(11_000),
        }),
    });

    assert.equal(response.status, 413);

    assert.deepEqual(await response.json(), {
        message: "Request body is too large",
    });

    assertNoStore(response);
});

// Reject arbitrary status properties and protect server logs.
test("masks unexpected dependency errors", async (t) => {
    const logs = t.mock.method(console, "error", () => {});

    const original = prisma.project.findMany;

    try {
        // Simulate an unexpected dependency failure.
        prisma.project.findMany = async () => {
            throw Object.assign(
                new Error("private-test-marker"),
                {
                    status: 400,
                },
            );
        };

        const response = await request("/api/projects");

        assert.equal(response.status, 500);

        assert.deepEqual(await response.json(), {
            message: "Internal server error",
        });

        assertNoStore(response);

        // Only safe metadata may appear in server logs.
        assert.deepEqual(
            logs.mock.calls.map((call) => call.arguments),
            [["API request failed", { status: 500 }]],
        );
    } finally {
        // Restore the original mocked database method.
        prisma.project.findMany = original;
    }
});

// Test 13: Mask internal application errors.
test("masks internal HTTP error messages", async () => {
    const { createHttpError } = await import("../src/lib/errors/httpError.ts");

    const original = prisma.project.findMany;

    try {
        // Simulate an internal application error.
        prisma.project.findMany = async () => {
            throw createHttpError(500, "private-test-marker");
        };

        const response = await request("/api/projects");

        assert.equal(response.status, 500);

        // Ensure internal error messages remain private.
        assert.deepEqual(await response.json(), {
            message: "Internal server error",
        });

        assertNoStore(response);
    } finally {
        prisma.project.findMany = original;
    }
});

// Test 14: Preserve only approved service-unavailable messages.
test("sanitizes service-unavailable errors", async () => {
    const { createHttpError } = await import("../src/lib/errors/httpError.ts");

    const original = prisma.project.findMany;

    try {
        for (const [input, expected] of [
            ["private-test-marker", "Service temporarily unavailable"],
            [
                "Account deletion is temporarily unavailable",
                "Account deletion is temporarily unavailable",
            ],
        ]) {
            // Simulate service-unavailable responses.
            prisma.project.findMany = async () => {
                throw createHttpError(503, input);
            };

            const response = await request("/api/projects");

            assert.equal(response.status, 503);

            // Verify that only approved messages are exposed.
            assert.deepEqual(await response.json(), {
                message: expected,
            });

            assertNoStore(response);
        }
    } finally {
        prisma.project.findMany = original;
    }
});

// Replace Prisma proxy methods and restore them after each test.
function mockPrismaMethod(t, delegate, method, implementation) {
    const original = delegate[method];

    const mock = t.mock.fn(implementation);

    delegate[method] = mock;

    t.after(() => {
        delegate[method] = original;
    });

    return mock;
}

// Send authenticated write requests against the local test server.
function writeRequest(path, method, body) {
    return fetch(`${baseUrl}${path}`, {
        method,

        headers: {
            Authorization: "Bearer user-a",
            "Content-Type": "application/json",
        },

        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

// Create genuine Prisma errors without contacting a real database.
function knownDatabaseError(
    Prisma,
    code,
    message = "private-test-marker",
) {
    return new Prisma.PrismaClientKnownRequestError(message, {
        code,
        clientVersion: "7.10.1",
    });
}

// Confirm connection failures return a sanitized 503 response.
test("returns 503 for recognized database availability failures", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    const failures = [
        ...["P1001", "P1002", "P1017", "P2024", "P2037"].map(
            (code) => knownDatabaseError(Prisma, code),
        ),

        new Prisma.PrismaClientInitializationError(
            "private-test-marker",
            "7.10.1",
            "P1001",
        ),
    ];

    let failure;

    const findMany = mockPrismaMethod(
        t,
        prisma.project,
        "findMany",
        async () => {
            throw failure;
        },
    );

    for (failure of failures) {
        const response = await request("/api/projects");

        assert.equal(response.status, 503);

        assert.deepEqual(await response.json(), {
            message: "Service temporarily unavailable",
        });

        assertNoStore(response);
    }

    // The API must not retry requests internally.
    assert.equal(
        findMany.mock.callCount(),
        failures.length,
    );
});

// Distinguish transaction timeouts from invalid transaction use.
test("returns 503 only for timeout-specific P2028 errors", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    const cases = [
        [
            "Transaction API error: Unable to start a transaction in the given time.",
            503,
        ],
        [
            "Transaction API error: A query cannot be executed on an expired transaction.",
            503,
        ],
        [
            "Transaction API error: Transaction not found.",
            500,
        ],
        [
            "Transaction API error: Transaction already closed: A query cannot be executed on a committed transaction.",
            500,
        ],
    ];

    let failure;

    mockPrismaMethod(
        t,
        prisma.project,
        "findMany",
        async () => {
            throw failure;
        },
    );

    for (const [message, status] of cases) {
        failure = knownDatabaseError(
            Prisma,
            "P2028",
            message + " private-test-marker",
        );

        const response = await request("/api/projects");

        assert.equal(response.status, status);

        assert.deepEqual(await response.json(), {
            message:
                status === 503
                    ? "Service temporarily unavailable"
                    : "Internal server error",
        });

        assertNoStore(response);
    }
});

// Keep forged error codes and permanent database failures generic.
test("rejects forged database codes and masks permanent failures", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    const failures = [
        Object.assign(
            new Error("private-test-marker"),
            { code: "P2024" },
        ),

        knownDatabaseError(Prisma, "P2002"),

        knownDatabaseError(Prisma, "P2025"),

        new Prisma.PrismaClientInitializationError(
            "private-test-marker",
            "7.10.1",
            "P1000",
        ),
    ];

    let failure;

    mockPrismaMethod(
        t,
        prisma.project,
        "findMany",
        async () => {
            throw failure;
        },
    );

    for (failure of failures) {
        const response = await request("/api/projects");

        assert.equal(response.status, 500);

        assert.deepEqual(await response.json(), {
            message: "Internal server error",
        });

        assertNoStore(response);
    }
});

// Simulate a Prisma 7 raw-query wrapper with a driver adapter failure.
function rawDatabaseError(Prisma, kind) {
    return new Prisma.PrismaClientKnownRequestError(
        "private-test-marker",
        {
            code: "P2010",

            clientVersion: "7.10.1",

            meta: {
                driverAdapterError: new Error(
                    "private-test-marker",
                    {
                        cause: { kind },
                    },
                ),
            },
        },
    );
}

// Distinguish connectivity failures from ordinary raw SQL errors.
test("classifies raw query connectivity errors without masking SQL mistakes", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    let failure;

    mockPrismaMethod(
        t,
        prisma.project,
        "findMany",
        async () => {
            throw failure;
        },
    );

    const cases = [
        [
            rawDatabaseError(Prisma, "DatabaseNotReachable"),
            503,
        ],
        [
            rawDatabaseError(Prisma, "ConnectionClosed"),
            503,
        ],
        [
            rawDatabaseError(Prisma, "SocketTimeout"),
            503,
        ],
        [
            rawDatabaseError(Prisma, "TooManyConnections"),
            503,
        ],
        [
            rawDatabaseError(Prisma, "TableDoesNotExist"),
            500,
        ],
        [
            knownDatabaseError(Prisma, "P2010"),
            500,
        ],
    ];

    for (const [error, status] of cases) {
        failure = error;

        const response = await request("/api/projects");

        assert.equal(response.status, status);

        assert.deepEqual(await response.json(), {
            message:
                status === 503
                    ? "Service temporarily unavailable"
                    : "Internal server error",
        });

        assertNoStore(response);
    }
});

// Do not provision accounts after an unavailable read-path lookup.
test("fails closed when account synchronization loses database access", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    const read = mockPrismaMethod(
        t,
        prisma,
        "$queryRaw",
        async () => {
            throw rawDatabaseError(
                Prisma,
                "DatabaseNotReachable",
            );
        },
    );

    const transaction = mockPrismaMethod(
        t,
        prisma,
        "$transaction",
        async () => {
            assert.fail("Provisioning must not run");
        },
    );

    const response = await request("/api/auth/me");

    assert.equal(response.status, 503);

    assert.deepEqual(await response.json(), {
        message: "Service temporarily unavailable",
    });

    assertNoStore(response);

    assert.equal(read.mock.callCount(), 1);

    assert.equal(transaction.mock.callCount(), 0);
});

// Never replay writes after a database connection failure.
test("does not replay a failed database mutation", async (t) => {
    const { Prisma } = await import(
        "../src/generated/prisma/client.ts"
    );

    const create = mockPrismaMethod(
        t,
        prisma.project,
        "create",
        async () => {
            throw knownDatabaseError(Prisma, "P1017");
        },
    );

    const response = await writeRequest(
        "/api/projects",
        "POST",
        {
            name: "Test project",
        },
    );

    assert.equal(response.status, 503);

    assert.deepEqual(await response.json(), {
        message: "Service temporarily unavailable",
    });

    assertNoStore(response);

    assert.equal(create.mock.callCount(), 1);
});

// Test 15: Ensure task filters cannot override the authenticated owner.
test("scopes task lists to the authenticated owner", async (t) => {
    const findMany = mockPrismaMethod(
        t,
        prisma.task,
        "findMany",
        async ({ where }) => {
            assert.equal(where.userId, userA.id);

            assert.equal(where.status, "DONE");

            return [];
        },
    );

    const response = await request("/api/tasks?status=DONE&userId=" + userB.id);

    assert.equal(response.status, 200);

    assert.deepEqual(await response.json(), {
        tasks: [],
    });

    assert.equal(findMany.mock.callCount(), 1);

    assertNoStore(response);
});

// Test 16: Deny access to tasks belonging to another user.
test("denies access to another user's task", async (t) => {
    const taskId = "00000000-0000-4000-8000-000000000021";

    const findFirst = mockPrismaMethod(
        t,
        prisma.task,
        "findFirst",
        async ({ where }) => {
            assert.deepEqual(where, {
                id: taskId,
                userId: userA.id,
            });

            return null;
        },
    );

    const response = await request(`/api/tasks/${taskId}`);

    assert.equal(response.status, 404);

    assert.deepEqual(await response.json(), {
        message: "Task not found",
    });

    assert.equal(findFirst.mock.callCount(), 1);

    assertNoStore(response);
});

// Test 17: Require ownership for update and delete operations.
test("rejects cross-account project and task writes", async (t) => {
    const { Prisma } = await import("../src/generated/prisma/client.ts");

    const cases = [
        {
            resource: "projects",
            model: prisma.project,
            id: projects[2].id,
            body: {
                name: "Changed",
            },
            message: "Project not found",
        },
        {
            resource: "tasks",
            model: prisma.task,
            id: "00000000-0000-4000-8000-000000000021",
            body: {
                title: "Changed",
            },
            message: "Task not found",
        },
    ];

    for (const { resource, model, id, body, message } of cases) {
        for (const [method, operation] of [
            ["PATCH", "update"],
            ["DELETE", "delete"],
        ]) {
            const mock = mockPrismaMethod(
                t,
                model,
                operation,
                async ({ where }) => {
                    assert.deepEqual(where, {
                        id,
                        userId: userA.id,
                    });

                    throw new Prisma.PrismaClientKnownRequestError(
                        "Test record not found",
                        {
                            code: "P2025",
                            clientVersion: "test",
                        },
                    );
                },
            );

            const response = await writeRequest(
                `/api/${resource}/${id}`,
                method,
                method === "PATCH" ? body : undefined,
            );

            assert.equal(response.status, 404);

            assert.deepEqual(await response.json(), {
                message,
            });

            assert.equal(mock.mock.callCount(), 1);

            assertNoStore(response);
        }
    }
});

// Test 18: Reject task assignments to another user's project.
test("rejects foreign project assignments before task writes", async (t) => {
    const foreignProjectId = projects[2].id;

    const create = mockPrismaMethod(t, prisma.task, "create", async () => {
        assert.fail("A foreign project must not reach a task creation");
    });

    const update = mockPrismaMethod(t, prisma.task, "update", async () => {
        assert.fail("A foreign project must not reach a task update");
    });

    const createResponse = await writeRequest("/api/tasks", "POST", {
        title: "Test task",
        projectId: foreignProjectId,
    });

    const updateResponse = await writeRequest(
        "/api/tasks/00000000-0000-4000-8000-000000000021",
        "PATCH",
        {
            projectId: foreignProjectId,
        },
    );

    for (const response of [createResponse, updateResponse]) {
        assert.equal(response.status, 404);

        assert.deepEqual(await response.json(), {
            message: "Project not found",
        });

        assertNoStore(response);
    }

    assert.equal(create.mock.callCount(), 0);

    assert.equal(update.mock.callCount(), 0);
});

// Test 19: Never accept client-supplied owner IDs.
test("derives new resource owners from verified authentication", async (t) => {
    const createProject = mockPrismaMethod(
        t,
        prisma.project,
        "create",
        async ({ data }) => {
            assert.deepEqual(data, {
                name: "Test project",
                userId: userA.id,
            });

            return {
                id: projects[0].id,
                name: data.name,
            };
        },
    );

    const createTask = mockPrismaMethod(
        t,
        prisma.task,
        "create",
        async ({ data }) => {
            assert.deepEqual(data, {
                title: "Test task",
                userId: userA.id,
            });

            return {
                id: "00000000-0000-4000-8000-000000000021",
                title: data.title,
            };
        },
    );

    for (const [resource, body] of [
        [
            "projects",
            {
                name: "Test project",
                userId: userB.id,
            },
        ],
        [
            "tasks",
            {
                title: "Test task",
                userId: userB.id,
            },
        ],
    ]) {
        const response = await writeRequest(`/api/${resource}`, "POST", body);

        assert.equal(response.status, 201);

        await response.json();

        assertNoStore(response);
    }

    assert.equal(createProject.mock.callCount(), 1);

    assert.equal(createTask.mock.callCount(), 1);
});

// Prevent clients from changing project ownership.
test("ignores client-supplied project ownership updates", async (t) => {
    const projectId = projects[0].id;

    const update = mockPrismaMethod(
        t,
        prisma.project,
        "update",
        async ({ where, data }) => {
            assert.deepEqual(where, {
                id: projectId,
                userId: userA.id,
            });

            assert.deepEqual(data, {
                name: "Updated project",
            });

            return {
                id: projectId,
                name: data.name,
            };
        },
    );

    const response = await writeRequest(
        `/api/projects/${projectId}`,
        "PATCH",
        {
            name: "Updated project",
            userId: userB.id,
            id: projects[2].id,
        },
    );

    assert.equal(response.status, 200);

    assert.deepEqual(await response.json(), {
        project: {
            id: projectId,
            name: "Updated project",
        },
    });

    assert.equal(update.mock.callCount(), 1);

    assertNoStore(response);
});

// Prevent clients from changing task ownership.
test("ignores client-supplied task ownership updates", async (t) => {
    const taskId = "00000000-0000-4000-8000-000000000021";

    const update = mockPrismaMethod(
        t,
        prisma.task,
        "update",
        async ({ where, data }) => {
            assert.deepEqual(where, {
                id: taskId,
                userId: userA.id,
            });

            assert.deepEqual(data, {
                title: "Updated task",
            });

            return {
                id: taskId,
                title: data.title,
            };
        },
    );

    const response = await writeRequest(
        `/api/tasks/${taskId}`,
        "PATCH",
        {
            title: "Updated task",
            userId: userB.id,
            id: "00000000-0000-4000-8000-000000000022",
        },
    );

    assert.equal(response.status, 200);

    assert.deepEqual(await response.json(), {
        task: {
            id: taskId,
            title: "Updated task",
        },
    });

    assert.equal(update.mock.callCount(), 1);

    assertNoStore(response);
});

// Reject unauthorized identity and profile field updates.
test("rejects restricted profile fields", async (t) => {
    const update = mockPrismaMethod(
        t,
        prisma.user,
        "update",
        async () => {
            assert.fail("Unauthorized profile update");
        },
    );

    const cases = [
        {
            name: "Updated User",
            id: userB.id,
        },
        {
            name: "Updated User",
            firebaseUid: "uid-b",
        },
        {
            name: "Updated User",
            email: userB.email,
        },
        {
            name: "Updated User",
            role: "admin",
        },
    ];

    for (const body of cases) {
        const response = await writeRequest(
            "/api/auth/me",
            "PATCH",
            body,
        );

        assert.equal(response.status, 400);

        const result = await response.json();

        assert.equal(result.message, "Validation failed");

        assertNoStore(response);
    }

    assert.equal(update.mock.callCount(), 0);
});

// Verify that rate-limit policies match the authentication state.
test("exposes only applicable rate-limit policies", async () => {
    const authenticated = await request("/api/projects");

    assert.equal(authenticated.status, 200);

    const policies =
        authenticated.headers.get("ratelimit-policy") ?? "";

    assert.match(policies, /"ip-api";\s*q=300;\s*w=60/);

    assert.match(policies, /"user-api";\s*q=120;\s*w=60/);

    assertNoStore(authenticated);

    await authenticated.json();

    const anonymous = await request("/api/projects", null);

    assert.equal(anonymous.status, 401);

    const anonymousPolicies =
        anonymous.headers.get("ratelimit-policy") ?? "";

    assert.match(
        anonymousPolicies,
        /"ip-api";\s*q=300;\s*w=60/,
    );

    assert.doesNotMatch(anonymousPolicies, /"user-api"/);

    await anonymous.json();

    const health = await request("/api/health", null);

    assert.equal(health.status, 200);

    assert.equal(health.headers.get("ratelimit"), null);

    assert.equal(
        health.headers.get("ratelimit-policy"),
        null,
    );

    await health.json();
});

// Verify a consistent rate-limit response.
async function assertRateLimited(response) {
    assert.equal(response.status, 429);

    assert.deepEqual(await response.json(), {
        message: "Too many requests. Try again later.",
    });

    assert.ok(Number(response.headers.get("retry-after")) > 0);

    assertNoStore(response);
}

// Test 20: Health probes must not consume the normal IP quota.
test("keeps repeated health checks outside the API quota", async () => {
    for (let attempt = 0; attempt < 301; attempt += 1) {
        const response = await request("/api/health", null);

        assert.equal(response.status, 200);

        assertNoStore(response);

        await response.json();
    }

    // Normal API requests must remain available.
    const response = await request("/api/projects");

    assert.equal(response.status, 200);

    await response.json();
});

// Test 21: Limit account deletion separately for each verified UID.
test("limits repeated account deletion attempts per identity", async () => {
    // Send a deletion request for the specified test identity.
    function deleteRequest(token) {
        return fetch(`${baseUrl}/api/auth/account`, {
            method: "DELETE",

            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    }

    // Deletion is disabled in the test environment.
    for (let attempt = 0; attempt < 5; attempt += 1) {
        const response = await deleteRequest("user-a");

        assert.equal(response.status, 503);

        await response.json();
    }

    // Reject the sixth deletion attempt.
    await assertRateLimited(await deleteRequest("user-a"));

    // Another user must retain a separate deletion quota.
    const otherUser = await deleteRequest("user-b");

    assert.equal(otherUser.status, 503);

    await otherUser.json();

    // The deletion quota must not block normal project requests.
    const projects = await request("/api/projects");

    assert.equal(projects.status, 200);

    await projects.json();
});

// Test 22: The authenticated quota follows the user across routes.
test("isolates authenticated rate limits by verified identity", async () => {
    let limited = false;

    for (let attempt = 0; attempt < 121; attempt += 1) {
        const response = await request("/api/projects");

        // Stop when the authenticated quota is exhausted.
        if (response.status === 429) {
            await assertRateLimited(response);

            limited = true;

            break;
        }

        assert.equal(response.status, 200);

        await response.json();
    }

    // Require the authenticated limiter to reject excess requests.
    assert.equal(limited, true);

    // Different resource routes share the same authenticated quota.
    await assertRateLimited(await request("/api/tasks"));

    // A different verified user retains a separate quota.
    const response = await request("/api/projects", "user-b");

    assert.equal(response.status, 200);

    await response.json();
});

// Test account synchronization directly without consuming HTTP quotas.
const { syncFirebaseUser } =
    await import("../src/services/user/syncFirebaseUser.ts");

const syncToken = {
    uid: "uid-sync",
    email: "  New@Example.invalid ",
    email_verified: true,
    name: " New user ",
};

const deletionRow = {
    id: null,
    name: null,
    email: null,
    avatarUrl: null,
    deletionRequested: true,
};

// Record calls in the order in which the transaction executes them.
function mockAccountSync(t, rows) {
    const calls = [];

    const create = t.mock.fn(async ({ data, select }) => {
        calls.push("create");

        assert.deepEqual(data, {
            firebaseUid: "uid-sync",
            email: "new@example.invalid",
            name: "New user",
            avatarUrl: null,
        });

        assert.deepEqual(select, {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
        });

        return userA;
    });

    const originalTransaction = prisma.$transaction;

    const transaction = t.mock.fn(async (operation) =>
        operation({
            $queryRaw: async (strings, ...values) => {
                const sql = strings.join("");

                if (sql.includes("pg_advisory_xact_lock")) {
                    calls.push("lock");

                    assert.deepEqual(values, ["planboard:firebase:uid-sync"]);

                    return [];
                }

                calls.push("lookup");

                assert.match(sql, /FROM "users"/);

                assert.match(sql, /UNION ALL/);

                assert.match(sql, /FROM "account_deletions"/);

                assert.deepEqual(values, ["uid-sync", "uid-sync"]);

                return rows;
            },

            user: { create },
        }),
    );

    prisma.$transaction = transaction;

    t.after(() => {
        prisma.$transaction = originalTransaction;
    });

    return { calls, create, transaction };
}

test("reuses an existing account with one lookup after locking", async (t) => {
    const { calls, create } = mockAccountSync(t, [
        {
            ...userA,
            deletionRequested: false,
        },
    ]);

    assert.deepEqual(await syncFirebaseUser(syncToken), userA);

    assert.deepEqual(calls, ["lock", "lookup"]);

    assert.equal(create.mock.callCount(), 0);
});

test("blocks a deletion marker even when a local user exists", async (t) => {
    const { calls, create } = mockAccountSync(t, [
        {
            ...userA,
            deletionRequested: false,
        },
        deletionRow,
    ]);

    await assert.rejects(syncFirebaseUser(syncToken), {
        status: 403,
        message: "Account deletion requested",
    });

    assert.deepEqual(calls, ["lock", "lookup"]);

    assert.equal(create.mock.callCount(), 0);
});

test("never recreates an account with a deletion marker", async (t) => {
    const { calls, create } = mockAccountSync(t, [deletionRow]);

    await assert.rejects(syncFirebaseUser(syncToken), {
        status: 403,
        message: "Account deletion requested",
    });

    assert.deepEqual(calls, ["lock", "lookup"]);

    assert.equal(create.mock.callCount(), 0);
});

test("provisions an account only after an empty lookup", async (t) => {
    const { calls, create } = mockAccountSync(t, []);

    assert.deepEqual(await syncFirebaseUser(syncToken), userA);

    assert.deepEqual(calls, ["lock", "lookup", "create"]);

    assert.equal(create.mock.callCount(), 1);
});

test("rejects unverified identities before opening a transaction", async (t) => {
    const { calls, transaction } = mockAccountSync(t, []);

    await assert.rejects(
        syncFirebaseUser({
            ...syncToken,
            email_verified: false,
        }),
        {
            status: 403,
        },
    );

    assert.deepEqual(calls, []);

    assert.equal(transaction.mock.callCount(), 0);
});

// Override the direct lookup separately from the locked lookup.
function mockReadAccount(t, rows) {
    return mockPrismaMethod(
        t,
        prisma,
        "$queryRaw",
        async (strings, ...values) => {
            assert.match(strings.join(""), /FROM "account_deletions"/);

            assert.deepEqual(values, ["uid-sync", "uid-sync"]);

            return rows;
        },
    );
}

test("reads an existing account without opening an interactive transaction", async (t) => {
    const read = mockReadAccount(t, [
        {
            ...userA,
            deletionRequested: false,
        },
    ]);

    const { transaction, create } = mockAccountSync(t, []);

    assert.deepEqual(
        await syncFirebaseUser(syncToken, {
            allowReadFastPath: true,
        }),
        userA,
    );

    assert.equal(read.mock.callCount(), 1);

    assert.equal(transaction.mock.callCount(), 0);

    assert.equal(create.mock.callCount(), 0);
});

test("rejects a committed deletion marker without opening a transaction", async (t) => {
    const read = mockReadAccount(t, [
        {
            ...userA,
            deletionRequested: false,
        },
        deletionRow,
    ]);

    const { transaction, create } = mockAccountSync(t, []);

    await assert.rejects(
        syncFirebaseUser(syncToken, {
            allowReadFastPath: true,
        }),
        {
            status: 403,
            message: "Account deletion requested",
        },
    );

    assert.equal(read.mock.callCount(), 1);

    assert.equal(transaction.mock.callCount(), 0);

    assert.equal(create.mock.callCount(), 0);
});

test("rechecks missing accounts under the lock before provisioning", async (t) => {
    const read = mockReadAccount(t, []);

    const { calls, create } = mockAccountSync(t, []);

    assert.deepEqual(
        await syncFirebaseUser(syncToken, {
            allowReadFastPath: true,
        }),
        userA,
    );

    assert.equal(read.mock.callCount(), 1);

    assert.deepEqual(calls, ["lock", "lookup", "create"]);

    assert.equal(create.mock.callCount(), 1);
});

test("blocks deletion committed between the fast lookup and the locked lookup", async (t) => {
    const read = mockReadAccount(t, []);

    const { calls, create } = mockAccountSync(t, [deletionRow]);

    await assert.rejects(
        syncFirebaseUser(syncToken, {
            allowReadFastPath: true,
        }),
        {
            status: 403,
            message: "Account deletion requested",
        },
    );

    assert.equal(read.mock.callCount(), 1);

    assert.deepEqual(calls, ["lock", "lookup"]);

    assert.equal(create.mock.callCount(), 0);
});

test("does not use the read fast path for default synchronization", async (t) => {
    const read = mockReadAccount(t, []);

    const { calls } = mockAccountSync(t, [
        {
            ...userA,
            deletionRequested: false,
        },
    ]);

    assert.deepEqual(await syncFirebaseUser(syncToken), userA);

    assert.equal(read.mock.callCount(), 0);

    assert.deepEqual(calls, ["lock", "lookup"]);
});

test("rejects unverified fast-path identities before database access", async (t) => {
    const read = mockReadAccount(t, []);

    const { transaction } = mockAccountSync(t, []);

    await assert.rejects(
        syncFirebaseUser(
            {
                ...syncToken,
                email_verified: false,
            },
            {
                allowReadFastPath: true,
            },
        ),
        {
            status: 403,
        },
    );

    assert.equal(read.mock.callCount(), 0);

    assert.equal(transaction.mock.callCount(), 0);
});

test("propagates a failed fast-path lookup without provisioning", async (t) => {
    const error = new Error("Synthetic database failure");

    const read = mockPrismaMethod(t, prisma, "$queryRaw", async () => {
        throw error;
    });

    const { transaction, create } = mockAccountSync(t, []);

    await assert.rejects(
        syncFirebaseUser(syncToken, {
            allowReadFastPath: true,
        }),
        (errorReceived) => errorReceived === error,
    );

    assert.equal(read.mock.callCount(), 1);

    assert.equal(transaction.mock.callCount(), 0);

    assert.equal(create.mock.callCount(), 0);
});

// Test 23: Exhaust the IP quota without authenticated requests.
// Keep this test last because it exhausts the shared IP limit.
test("limits unauthenticated requests without blocking health checks", async () => {
    let limited = false;

    for (let attempt = 0; attempt < 301; attempt += 1) {
        const response = await request("/api/projects", null);

        // Stop when the shared IP quota is exhausted.
        if (response.status === 429) {
            await assertRateLimited(response);

            limited = true;

            break;
        }

        // Requests without credentials must remain unauthorized.
        assert.equal(response.status, 401);

        await response.json();
    }

    // Require the IP limiter to reject excess requests.
    assert.equal(limited, true);

    // Health checks must remain available after quota exhaustion.
    const health = await request("/api/health", null);

    assert.equal(health.status, 200);

    assertNoStore(health);

    await health.json();
});
