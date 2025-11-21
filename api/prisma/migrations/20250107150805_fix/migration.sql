/*
  Warnings:

  - You are about to drop the `SingerContry` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SingerContry" DROP CONSTRAINT "SingerContry_countryId_fkey";

-- DropForeignKey
ALTER TABLE "SingerContry" DROP CONSTRAINT "SingerContry_singerId_fkey";

-- DropTable
DROP TABLE "SingerContry";

-- CreateTable
CREATE TABLE "SingerCountry" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "singerId" INTEGER NOT NULL,

    CONSTRAINT "SingerCountry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SingerCountry_singerId_key" ON "SingerCountry"("singerId");

-- AddForeignKey
ALTER TABLE "SingerCountry" ADD CONSTRAINT "SingerCountry_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerCountry" ADD CONSTRAINT "SingerCountry_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
