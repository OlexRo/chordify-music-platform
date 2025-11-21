/*
  Warnings:

  - You are about to drop the column `descriptionAward` on the `Language` table. All the data in the column will be lost.
  - You are about to drop the column `photoPath` on the `Language` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Language" DROP COLUMN "descriptionAward",
DROP COLUMN "photoPath";
