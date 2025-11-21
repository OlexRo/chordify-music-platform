/*
  Warnings:

  - You are about to drop the column `blockCount` on the `BlockedUser` table. All the data in the column will be lost.
  - You are about to drop the column `lastBlockedAt` on the `BlockedUser` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "BlockedUser" DROP COLUMN "blockCount",
DROP COLUMN "lastBlockedAt";
