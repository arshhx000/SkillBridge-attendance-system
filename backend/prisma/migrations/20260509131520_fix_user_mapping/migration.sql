/*
  Warnings:

  - You are about to drop the column `markedAt` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `sessionId` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `studentId` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `batchId` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `createdById` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `expiresAt` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `maxUses` on the `batch_invites` table. All the data in the column will be lost.
  - You are about to drop the column `usedCount` on the `batch_invites` table. All the data in the column will be lost.
  - The primary key for the `batch_students` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `batchId` on the `batch_students` table. All the data in the column will be lost.
  - You are about to drop the column `joinedAt` on the `batch_students` table. All the data in the column will be lost.
  - You are about to drop the column `studentId` on the `batch_students` table. All the data in the column will be lost.
  - The primary key for the `batch_trainers` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `assignedAt` on the `batch_trainers` table. All the data in the column will be lost.
  - You are about to drop the column `batchId` on the `batch_trainers` table. All the data in the column will be lost.
  - You are about to drop the column `trainerId` on the `batch_trainers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `batches` table. All the data in the column will be lost.
  - You are about to drop the column `institutionId` on the `batches` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `institutions` table. All the data in the column will be lost.
  - You are about to drop the column `batchId` on the `sessions` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `sessions` table. All the data in the column will be lost.
  - You are about to drop the column `endTime` on the `sessions` table. All the data in the column will be lost.
  - You are about to drop the column `startTime` on the `sessions` table. All the data in the column will be lost.
  - You are about to drop the column `trainerId` on the `sessions` table. All the data in the column will be lost.
  - You are about to drop the column `clerkUserId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `institutionId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `passwordHash` on the `users` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[session_id,student_id]` on the table `attendance` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[institution_id,name]` on the table `batches` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[clerk_user_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `session_id` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `student_id` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batch_id` to the `batch_invites` table without a default value. This is not possible if the table is not empty.
  - Added the required column `created_by_id` to the `batch_invites` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batch_id` to the `batch_students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `student_id` to the `batch_students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batch_id` to the `batch_trainers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `trainer_id` to the `batch_trainers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `institution_id` to the `batches` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batch_id` to the `sessions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `end_time` to the `sessions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `start_time` to the `sessions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `trainer_id` to the `sessions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `clerk_user_id` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "attendance" DROP CONSTRAINT "attendance_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "attendance" DROP CONSTRAINT "attendance_studentId_fkey";

-- DropForeignKey
ALTER TABLE "batch_invites" DROP CONSTRAINT "batch_invites_batchId_fkey";

-- DropForeignKey
ALTER TABLE "batch_invites" DROP CONSTRAINT "batch_invites_createdById_fkey";

-- DropForeignKey
ALTER TABLE "batch_students" DROP CONSTRAINT "batch_students_batchId_fkey";

-- DropForeignKey
ALTER TABLE "batch_students" DROP CONSTRAINT "batch_students_studentId_fkey";

-- DropForeignKey
ALTER TABLE "batch_trainers" DROP CONSTRAINT "batch_trainers_batchId_fkey";

-- DropForeignKey
ALTER TABLE "batch_trainers" DROP CONSTRAINT "batch_trainers_trainerId_fkey";

-- DropForeignKey
ALTER TABLE "batches" DROP CONSTRAINT "batches_institutionId_fkey";

-- DropForeignKey
ALTER TABLE "sessions" DROP CONSTRAINT "sessions_batchId_fkey";

-- DropForeignKey
ALTER TABLE "sessions" DROP CONSTRAINT "sessions_trainerId_fkey";

-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_institutionId_fkey";

-- DropIndex
DROP INDEX "attendance_sessionId_status_idx";

-- DropIndex
DROP INDEX "attendance_sessionId_studentId_key";

-- DropIndex
DROP INDEX "attendance_studentId_idx";

-- DropIndex
DROP INDEX "batch_invites_batchId_idx";

-- DropIndex
DROP INDEX "batch_students_studentId_idx";

-- DropIndex
DROP INDEX "batch_trainers_trainerId_idx";

-- DropIndex
DROP INDEX "batches_institutionId_idx";

-- DropIndex
DROP INDEX "batches_institutionId_name_key";

-- DropIndex
DROP INDEX "sessions_batchId_idx";

-- DropIndex
DROP INDEX "sessions_trainerId_idx";

-- DropIndex
DROP INDEX "users_clerkUserId_key";

-- DropIndex
DROP INDEX "users_institutionId_idx";

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "markedAt",
DROP COLUMN "sessionId",
DROP COLUMN "studentId",
ADD COLUMN     "marked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "session_id" TEXT NOT NULL,
ADD COLUMN     "student_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "batch_invites" DROP COLUMN "batchId",
DROP COLUMN "createdAt",
DROP COLUMN "createdById",
DROP COLUMN "expiresAt",
DROP COLUMN "isActive",
DROP COLUMN "maxUses",
DROP COLUMN "usedCount",
ADD COLUMN     "batch_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "created_by_id" TEXT NOT NULL,
ADD COLUMN     "expires_at" TIMESTAMP(3),
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "max_uses" INTEGER,
ADD COLUMN     "used_count" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "batch_students" DROP CONSTRAINT "batch_students_pkey",
DROP COLUMN "batchId",
DROP COLUMN "joinedAt",
DROP COLUMN "studentId",
ADD COLUMN     "batch_id" TEXT NOT NULL,
ADD COLUMN     "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "student_id" TEXT NOT NULL,
ADD CONSTRAINT "batch_students_pkey" PRIMARY KEY ("batch_id", "student_id");

-- AlterTable
ALTER TABLE "batch_trainers" DROP CONSTRAINT "batch_trainers_pkey",
DROP COLUMN "assignedAt",
DROP COLUMN "batchId",
DROP COLUMN "trainerId",
ADD COLUMN     "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "batch_id" TEXT NOT NULL,
ADD COLUMN     "trainer_id" TEXT NOT NULL,
ADD CONSTRAINT "batch_trainers_pkey" PRIMARY KEY ("batch_id", "trainer_id");

-- AlterTable
ALTER TABLE "batches" DROP COLUMN "createdAt",
DROP COLUMN "institutionId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "institution_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "institutions" DROP COLUMN "createdAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "sessions" DROP COLUMN "batchId",
DROP COLUMN "createdAt",
DROP COLUMN "endTime",
DROP COLUMN "startTime",
DROP COLUMN "trainerId",
ADD COLUMN     "batch_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "end_time" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "start_time" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "trainer_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "clerkUserId",
DROP COLUMN "createdAt",
DROP COLUMN "institutionId",
DROP COLUMN "passwordHash",
ADD COLUMN     "clerk_user_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "institution_id" TEXT,
ADD COLUMN     "password_hash" TEXT;

-- CreateIndex
CREATE INDEX "attendance_student_id_idx" ON "attendance"("student_id");

-- CreateIndex
CREATE INDEX "attendance_session_id_status_idx" ON "attendance"("session_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_session_id_student_id_key" ON "attendance"("session_id", "student_id");

-- CreateIndex
CREATE INDEX "batch_invites_batch_id_idx" ON "batch_invites"("batch_id");

-- CreateIndex
CREATE INDEX "batch_students_student_id_idx" ON "batch_students"("student_id");

-- CreateIndex
CREATE INDEX "batch_trainers_trainer_id_idx" ON "batch_trainers"("trainer_id");

-- CreateIndex
CREATE INDEX "batches_institution_id_idx" ON "batches"("institution_id");

-- CreateIndex
CREATE UNIQUE INDEX "batches_institution_id_name_key" ON "batches"("institution_id", "name");

-- CreateIndex
CREATE INDEX "sessions_batch_id_idx" ON "sessions"("batch_id");

-- CreateIndex
CREATE INDEX "sessions_trainer_id_idx" ON "sessions"("trainer_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_clerk_user_id_key" ON "users"("clerk_user_id");

-- CreateIndex
CREATE INDEX "users_institution_id_idx" ON "users"("institution_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batches" ADD CONSTRAINT "batches_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_trainers" ADD CONSTRAINT "batch_trainers_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_trainers" ADD CONSTRAINT "batch_trainers_trainer_id_fkey" FOREIGN KEY ("trainer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_students" ADD CONSTRAINT "batch_students_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_students" ADD CONSTRAINT "batch_students_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_trainer_id_fkey" FOREIGN KEY ("trainer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_invites" ADD CONSTRAINT "batch_invites_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_invites" ADD CONSTRAINT "batch_invites_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
