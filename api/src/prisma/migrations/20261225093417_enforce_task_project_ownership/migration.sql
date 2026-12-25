/*
  Warnings:

  - A unique constraint covering the columns `[id,userId]` on the table `projects` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_projectId_fkey";

-- CreateIndex
CREATE UNIQUE INDEX "projects_id_userId_key" ON "projects"("id", "userId");

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_projectId_userId_fkey" FOREIGN KEY ("projectId", "userId") REFERENCES "projects"("id", "userId") ON DELETE CASCADE ON UPDATE RESTRICT;
