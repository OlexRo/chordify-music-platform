/*
  Warnings:

  - You are about to drop the column `awardId` on the `SingerContry` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[singerId]` on the table `SingerContry` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[languageId]` on the table `SingerLanguage` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `countryId` to the `SingerContry` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SingerContry" DROP CONSTRAINT "SingerContry_awardId_fkey";

-- AlterTable
ALTER TABLE "SingerContry" DROP COLUMN "awardId",
ADD COLUMN     "countryId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "SingerContry_singerId_key" ON "SingerContry"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerLanguage_languageId_key" ON "SingerLanguage"("languageId");

-- AddForeignKey
ALTER TABLE "SingerContry" ADD CONSTRAINT "SingerContry_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;
