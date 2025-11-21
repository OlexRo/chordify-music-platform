/*
  Warnings:

  - A unique constraint covering the columns `[yandexId]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Singer_group_key";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "yandexId" VARCHAR(64);

-- CreateIndex
CREATE UNIQUE INDEX "User_yandexId_key" ON "User"("yandexId");
