/*
  Warnings:

  - You are about to drop the column `addedAt` on the `PlaylistSong` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "PlaylistSong" DROP COLUMN "addedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
