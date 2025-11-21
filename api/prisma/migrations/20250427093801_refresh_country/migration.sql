/*
  Warnings:

  - A unique constraint covering the columns `[codeCountry]` on the table `Country` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Country" ADD COLUMN     "codeCountry" CHAR(2);

-- CreateIndex
CREATE UNIQUE INDEX "Country_codeCountry_key" ON "Country"("codeCountry");
