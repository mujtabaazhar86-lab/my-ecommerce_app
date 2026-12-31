-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "otp" DECIMAL(65,30),
ADD COLUMN     "otpexpires" DECIMAL(65,30),
ADD COLUMN     "otpverified" BOOLEAN NOT NULL DEFAULT false;
