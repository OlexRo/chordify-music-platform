/*
  Warnings:

  - You are about to drop the column `status` on the `Song` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Song" DROP COLUMN "status",
ADD COLUMN     "statusSong" BOOLEAN NOT NULL DEFAULT false;
