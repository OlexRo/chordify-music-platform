-- AlterTable
ALTER TABLE "Massage" ADD COLUMN     "blockedUserId" INTEGER;

-- AddForeignKey
ALTER TABLE "Massage" ADD CONSTRAINT "Massage_blockedUserId_fkey" FOREIGN KEY ("blockedUserId") REFERENCES "BlockedUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
