/*
  Warnings:

  - You are about to drop the column `singerName` on the `Singer` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Singer" DROP COLUMN "singerName",
ADD COLUMN     "group" VARCHAR(100);
