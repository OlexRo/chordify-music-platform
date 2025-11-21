/*
  Warnings:

  - Made the column `codeCountry` on table `Country` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Country" ALTER COLUMN "codeCountry" SET NOT NULL;
