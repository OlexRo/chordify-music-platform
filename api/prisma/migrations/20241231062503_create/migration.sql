-- CreateEnum
CREATE TYPE "MassageStatus" AS ENUM ('pending', 'reviewed', 'resolved');

-- CreateEnum
CREATE TYPE "PlaylistStatus" AS ENUM ('public', 'private', 'fromSinger', 'fromAdmin');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('user', 'singer', 'admin', 'superAdmin');

-- CreateTable
CREATE TABLE "Album" (
    "id" SERIAL NOT NULL,
    "titleAlbum" VARCHAR(150) NOT NULL,
    "descriptionAlbum" TEXT,
    "photoPath" VARCHAR(255),
    "releaseDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "singerId" INTEGER NOT NULL,

    CONSTRAINT "Album_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Award" (
    "id" SERIAL NOT NULL,
    "titleAward" VARCHAR(100) NOT NULL,
    "descriptionAward" TEXT NOT NULL,
    "photoPath" VARCHAR(255) NOT NULL,

    CONSTRAINT "Award_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlockedUser" (
    "id" SERIAL NOT NULL,
    "blockCount" INTEGER NOT NULL DEFAULT 1,
    "lastBlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "BlockedUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Country" (
    "id" SERIAL NOT NULL,
    "titleCountry" VARCHAR(100) NOT NULL,
    "descriptionCountry" TEXT NOT NULL,
    "photoPath" VARCHAR(255) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DislikeSong" (
    "id" SERIAL NOT NULL,
    "flag" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "DislikeSong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Download" (
    "id" SERIAL NOT NULL,
    "flag" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "Download_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Genre" (
    "id" SERIAL NOT NULL,
    "titleGenre" VARCHAR(100) NOT NULL,
    "descriptionGenre" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Genre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "History" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "History_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Language" (
    "id" SERIAL NOT NULL,
    "titleLanguage" VARCHAR(100) NOT NULL,
    "descriptionAward" TEXT NOT NULL,
    "photoPath" VARCHAR(255) NOT NULL,

    CONSTRAINT "Language_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LikeAlbum" (
    "id" SERIAL NOT NULL,
    "flag" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "albumId" INTEGER NOT NULL,

    CONSTRAINT "LikeAlbum_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LikeSinger" (
    "id" SERIAL NOT NULL,
    "flag" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "albumId" INTEGER NOT NULL,

    CONSTRAINT "LikeSinger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LikeSong" (
    "id" SERIAL NOT NULL,
    "flag" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "LikeSong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Massage" (
    "id" SERIAL NOT NULL,
    "textMassage" TEXT NOT NULL,
    "statusMassage" "MassageStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Massage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Playlist" (
    "id" SERIAL NOT NULL,
    "titlePlaylist" VARCHAR(100) NOT NULL,
    "descriptionPlaylist" TEXT,
    "statusPlaylist" "PlaylistStatus" NOT NULL DEFAULT 'public',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "Playlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Singer" (
    "id" SERIAL NOT NULL,
    "singerName" VARCHAR(100) NOT NULL,
    "nickName" VARCHAR(50) NOT NULL,
    "biography" TEXT,
    "photoPath" VARCHAR(255),
    "birthDate" TIMESTAMP(3) NOT NULL,
    "deathDate" TIMESTAMP,
    "careerStart" TIMESTAMP(3) NOT NULL,
    "careerEnd" TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Singer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SingerAward" (
    "id" SERIAL NOT NULL,
    "awardId" INTEGER NOT NULL,
    "singerId" INTEGER NOT NULL,

    CONSTRAINT "SingerAward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SingerLanguage" (
    "id" SERIAL NOT NULL,
    "languageId" INTEGER NOT NULL,
    "singerId" INTEGER NOT NULL,

    CONSTRAINT "SingerLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SingerContry" (
    "id" SERIAL NOT NULL,
    "awardId" INTEGER NOT NULL,
    "singerId" INTEGER NOT NULL,

    CONSTRAINT "SingerContry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Song" (
    "id" SERIAL NOT NULL,
    "titleSong" VARCHAR(100) NOT NULL,
    "photoPath" VARCHAR(255),
    "songPath" VARCHAR(255),
    "releaseDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "singerId" INTEGER NOT NULL,
    "albumId" INTEGER NOT NULL,
    "genreId" INTEGER NOT NULL,

    CONSTRAINT "Song_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "userName" VARCHAR(100) NOT NULL,
    "email" VARCHAR(64) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'user',
    "photoPath" VARCHAR(255),
    "hashedPassword" VARCHAR(255) NOT NULL,
    "resetPasswordToken" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Album_singerId_key" ON "Album"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "Award_titleAward_key" ON "Award"("titleAward");

-- CreateIndex
CREATE UNIQUE INDEX "BlockedUser_userId_key" ON "BlockedUser"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Country_titleCountry_key" ON "Country"("titleCountry");

-- CreateIndex
CREATE UNIQUE INDEX "DislikeSong_userId_key" ON "DislikeSong"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DislikeSong_songId_key" ON "DislikeSong"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Download_userId_key" ON "Download"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Download_songId_key" ON "Download"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Genre_userId_key" ON "Genre"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "History_userId_key" ON "History"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "History_songId_key" ON "History"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Language_titleLanguage_key" ON "Language"("titleLanguage");

-- CreateIndex
CREATE UNIQUE INDEX "LikeAlbum_userId_key" ON "LikeAlbum"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LikeAlbum_albumId_key" ON "LikeAlbum"("albumId");

-- CreateIndex
CREATE UNIQUE INDEX "LikeSinger_userId_key" ON "LikeSinger"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LikeSinger_albumId_key" ON "LikeSinger"("albumId");

-- CreateIndex
CREATE UNIQUE INDEX "LikeSong_userId_key" ON "LikeSong"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LikeSong_songId_key" ON "LikeSong"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Massage_userId_key" ON "Massage"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Playlist_userId_key" ON "Playlist"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Playlist_songId_key" ON "Playlist"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Singer_nickName_key" ON "Singer"("nickName");

-- CreateIndex
CREATE UNIQUE INDEX "Singer_userId_key" ON "Singer"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerAward_awardId_key" ON "SingerAward"("awardId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerAward_singerId_key" ON "SingerAward"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerLanguage_languageId_key" ON "SingerLanguage"("languageId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerLanguage_singerId_key" ON "SingerLanguage"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerContry_awardId_key" ON "SingerContry"("awardId");

-- CreateIndex
CREATE UNIQUE INDEX "SingerContry_singerId_key" ON "SingerContry"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "Song_singerId_key" ON "Song"("singerId");

-- CreateIndex
CREATE UNIQUE INDEX "Song_albumId_key" ON "Song"("albumId");

-- CreateIndex
CREATE UNIQUE INDEX "Song_genreId_key" ON "Song"("genreId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "Album" ADD CONSTRAINT "Album_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlockedUser" ADD CONSTRAINT "BlockedUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DislikeSong" ADD CONSTRAINT "DislikeSong_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DislikeSong" ADD CONSTRAINT "DislikeSong_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Download" ADD CONSTRAINT "Download_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Download" ADD CONSTRAINT "Download_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Genre" ADD CONSTRAINT "Genre_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "History" ADD CONSTRAINT "History_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "History" ADD CONSTRAINT "History_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeAlbum" ADD CONSTRAINT "LikeAlbum_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeAlbum" ADD CONSTRAINT "LikeAlbum_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "Album"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeSinger" ADD CONSTRAINT "LikeSinger_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeSinger" ADD CONSTRAINT "LikeSinger_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeSong" ADD CONSTRAINT "LikeSong_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikeSong" ADD CONSTRAINT "LikeSong_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Massage" ADD CONSTRAINT "Massage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Playlist" ADD CONSTRAINT "Playlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Playlist" ADD CONSTRAINT "Playlist_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Singer" ADD CONSTRAINT "Singer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerAward" ADD CONSTRAINT "SingerAward_awardId_fkey" FOREIGN KEY ("awardId") REFERENCES "Award"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerAward" ADD CONSTRAINT "SingerAward_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerLanguage" ADD CONSTRAINT "SingerLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerLanguage" ADD CONSTRAINT "SingerLanguage_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerContry" ADD CONSTRAINT "SingerContry_awardId_fkey" FOREIGN KEY ("awardId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SingerContry" ADD CONSTRAINT "SingerContry_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Song" ADD CONSTRAINT "Song_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Song" ADD CONSTRAINT "Song_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "Album"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Song" ADD CONSTRAINT "Song_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "Genre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
