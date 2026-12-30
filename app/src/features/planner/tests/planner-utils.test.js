import test from "node:test";
import assert from "node:assert/strict";

import { getTodayTaskGroups } from "../planner-utils.js";

// Use a fixed local date for deterministic tests.
const now = new Date(2026, 11, 28, 12);

// Return empty groups when no tasks exist.
test("returns empty groups for an empty workspace", () => {
    assert.deepEqual(getTodayTaskGroups([], now), {
        overdue: [],
        today: [],
        completed: [],
    });
});

// Group tasks according to their deadline and status.
test("groups overdue, due today and completed tasks", () => {
    const overdue = {
        id: "1",
        status: "TODO",
        dueDate: "2026-12-27",
    };

    const today = {
        id: "2",
        status: "IN_PROGRESS",
        dueDate: "2026-12-28",
    };

    const completed = {
        id: "3",
        status: "DONE",
        dueDate: "2026-12-28",
    };

    const result = getTodayTaskGroups(
        [overdue, today, completed],
        now,
    );

    assert.deepEqual(result, {
        overdue: [overdue],
        today: [today],
        completed: [completed],
    });
});

// Exclude tasks that do not belong to the Today planner.
test("excludes future, undated and previously due completed tasks", () => {
    const tasks = [
        {
            id: "1",
            status: "TODO",
            dueDate: "2026-12-29",
        },
        {
            id: "2",
            status: "TODO",
            dueDate: null,
        },
        {
            id: "3",
            status: "DONE",
            dueDate: "2026-12-27",
        },
    ];

    assert.deepEqual(getTodayTaskGroups(tasks, now), {
        overdue: [],
        today: [],
        completed: [],
    });
});

// Sort overdue tasks from the earliest deadline.
test("sorts overdue tasks by earliest deadline", () => {
    const tasks = [
        {
            id: "1",
            status: "TODO",
            dueDate: "2026-12-27",
        },
        {
            id: "2",
            status: "IN_PROGRESS",
            dueDate: "2026-12-25",
        },
        {
            id: "3",
            status: "TODO",
            dueDate: "2026-12-26",
        },
    ];

    const result = getTodayTaskGroups(tasks, now);

    assert.deepEqual(
        result.overdue.map((task) => task.id),
        ["2", "3", "1"],
    );
});

// Sort tasks due today by highest priority.
test("sorts today's tasks by priority", () => {
    const tasks = [
        {
            id: "1",
            status: "TODO",
            priority: "LOW",
            dueDate: "2026-12-28",
        },
        {
            id: "2",
            status: "IN_PROGRESS",
            priority: "HIGH",
            dueDate: "2026-12-28",
        },
        {
            id: "3",
            status: "TODO",
            priority: "MEDIUM",
            dueDate: "2026-12-28",
        },
    ];

    const result = getTodayTaskGroups(tasks, now);

    assert.deepEqual(
        result.today.map((task) => task.id),
        ["2", "3", "1"],
    );
});

// Move incomplete tasks to overdue after midnight.
test("updates task groups when the calendar day changes", () => {
    const task = {
        id: "1",
        status: "TODO",
        dueDate: "2026-12-28",
    };

    const beforeMidnight = new Date(2026, 11, 28, 23, 59);
    const afterMidnight = new Date(2026, 11, 29, 0, 0);

    assert.deepEqual(
        getTodayTaskGroups([task], beforeMidnight).today,
        [task],
    );

    assert.deepEqual(
        getTodayTaskGroups([task], afterMidnight).overdue,
        [task],
    );
});

// Preserve the original task collection.
test("does not mutate the original task array", () => {
    const tasks = [
        {
            id: "1",
            status: "TODO",
            priority: "LOW",
            dueDate: "2026-12-28",
        },
        {
            id: "2",
            status: "TODO",
            priority: "HIGH",
            dueDate: "2026-12-28",
        },
    ];

    getTodayTaskGroups(tasks, now);

    assert.deepEqual(
        tasks.map((task) => task.id),
        ["1", "2"],
    );
});