-- DropIndex
DROP INDEX "BlockedUser_userId_key";

-- DropIndex
DROP INDEX "DislikeSong_songId_key";

-- DropIndex
DROP INDEX "DislikeSong_userId_key";

-- DropIndex
DROP INDEX "Download_songId_key";

-- DropIndex
DROP INDEX "Download_userId_key";

-- DropIndex
DROP INDEX "Genre_userId_key";

-- DropIndex
DROP INDEX "History_songId_key";

-- DropIndex
DROP INDEX "History_userId_key";

-- DropIndex
DROP INDEX "LikeSinger_singerId_key";

-- DropIndex
DROP INDEX "LikeSinger_userId_key";

-- DropIndex
DROP INDEX "LikeSong_songId_key";

-- DropIndex
DROP INDEX "LikeSong_userId_key";

-- DropIndex
DROP INDEX "Massage_userId_key";

-- DropIndex
DROP INDEX "Playlist_songId_key";

-- DropIndex
DROP INDEX "Playlist_userId_key";

-- DropIndex
DROP INDEX "SingerAward_awardId_key";

-- DropIndex
DROP INDEX "SingerAward_singerId_key";

-- DropIndex
DROP INDEX "SingerContry_awardId_key";

-- DropIndex
DROP INDEX "SingerContry_singerId_key";

-- DropIndex
DROP INDEX "SingerLanguage_languageId_key";

-- DropIndex
DROP INDEX "SingerLanguage_singerId_key";

-- AlterTable
ALTER TABLE "History" ADD COLUMN     "flag" BOOLEAN NOT NULL DEFAULT true;
