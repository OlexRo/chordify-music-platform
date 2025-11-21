/*
  Warnings:

  - You are about to drop the column `playlistSongId` on the `PlaylistSong` table. All the data in the column will be lost.
  - Added the required column `playlistId` to the `PlaylistSong` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "PlaylistSong" DROP CONSTRAINT "PlaylistSong_playlistSongId_fkey";

-- AlterTable
ALTER TABLE "PlaylistSong" DROP COLUMN "playlistSongId",
ADD COLUMN     "playlistId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "PlaylistSong" ADD CONSTRAINT "PlaylistSong_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "Playlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
