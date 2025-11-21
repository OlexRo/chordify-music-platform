/*
  Warnings:

  - A unique constraint covering the columns `[awardId]` on the table `SingerAward` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "SingerAward_awardId_key" ON "SingerAward"("awardId");
