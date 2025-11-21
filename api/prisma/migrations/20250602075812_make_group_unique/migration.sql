/*
  Warnings:

  - A unique constraint covering the columns `[group]` on the table `Singer` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Singer_group_key" ON "Singer"("group");
