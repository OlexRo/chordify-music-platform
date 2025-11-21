/*
  Warnings:

  - You are about to drop the column `descriptionAward` on the `Award` table. All the data in the column will be lost.
  - You are about to drop the column `photoPath` on the `Award` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Award" DROP COLUMN "descriptionAward",
DROP COLUMN "photoPath";
