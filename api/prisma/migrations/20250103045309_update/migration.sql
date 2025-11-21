/*
  Warnings:

  - You are about to drop the column `albumId` on the `LikeSinger` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[singerId]` on the table `LikeSinger` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `singerId` to the `LikeSinger` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "LikeSinger" DROP CONSTRAINT "LikeSinger_albumId_fkey";

-- DropIndex
DROP INDEX "LikeSinger_albumId_key";

-- AlterTable
ALTER TABLE "LikeSinger" DROP COLUMN "albumId",
ADD COLUMN     "singerId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "LikeSinger_singerId_key" ON "LikeSinger"("singerId");

-- AddForeignKey
ALTER TABLE "LikeSinger" ADD CONSTRAINT "LikeSinger_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
