import { env } from "../config/env.js";
import bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";
import { TaskPriority, TaskStatus } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db/prisma.js";

async function main() {
    // Never seed a production database
    if (env.NODE_ENV === "production") {
        console.log("Seeding is disabled in production");
    }
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash("password", 12);

    console.log("User seeding started...");
    const user = await prisma.user.create({
        data: {
            email: "bob@gmail.com",
            name: "Bob",
            password: passwordHash,
        },
    });
    console.log("User seeding done. \n");

    console.log("Project seeding started...");
    const projects = await prisma.project.createManyAndReturn({
        data: [
            {
                name: "Website Redesign",
                description:
                    "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
                color: "#6366f1",
                userId: user.id,
            },
            {
                name: "Mobile App",
                description:
                    "Quod tempore facere provident aut dolor iusto quis!",
                color: "#10b981",
                userId: user.id,
            },
            {
                name: "Marketing",
                description:
                    "Earum blanditiis voluptatum maiores rerum dolores explicabo reiciendis.",
                color: "#f59e0b",
                userId: user.id,
            },
        ],
    });
    console.log("Project seeding done. \n");

    const projectIds = projects.map((p) => p.id);
    console.log("Task seeding started...");
    for (let i = 0; i < 24; i++) {
        await prisma.task.create({
            data: {
                title: faker.lorem.sentence({ min: 1, max: 6 }),
                description: faker.lorem.paragraph(),
                status: faker.helpers.arrayElement(Object.values(TaskStatus)),
                priority: faker.helpers.arrayElement(
                    Object.values(TaskPriority),
                ),
                dueDate: faker.date.between({
                    from: "2026-11-20",
                    to: "2026-12-31",
                }),
                userId: user.id,
                projectId: faker.helpers.arrayElement([...projectIds, null]),
            },
        });
    }
    console.log("Task seeding done. \n");
}

main();
