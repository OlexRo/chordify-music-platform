/*
  Warnings:

  - You are about to drop the column `statusPlaylist` on the `Playlist` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Playlist" DROP COLUMN "statusPlaylist",
ADD COLUMN     "PlaylistStatus" "PlaylistStatus" NOT NULL DEFAULT 'public';
