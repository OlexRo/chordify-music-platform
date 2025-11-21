-- CreateTable
CREATE TABLE "SongCollaborator" (
    "id" SERIAL NOT NULL,
    "songId" INTEGER NOT NULL,
    "singerId" INTEGER NOT NULL,
    "singerName" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SongCollaborator_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SongCollaborator" ADD CONSTRAINT "SongCollaborator_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;
