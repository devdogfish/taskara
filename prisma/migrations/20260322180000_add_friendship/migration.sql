-- Add username column with a temporary default so existing rows are filled,
-- then drop the default so it stays required going forward.
ALTER TABLE "User" ADD COLUMN "username" TEXT;
UPDATE "User" SET "username" = 'user_' || id::text WHERE "username" IS NULL;
ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- Add mood column with a default
ALTER TABLE "User" ADD COLUMN "mood" TEXT NOT NULL DEFAULT 'good';

-- Create Friendship table
CREATE TABLE "Friendship" (
    "id"        SERIAL PRIMARY KEY,
    "userAId"   INTEGER NOT NULL,
    "userBId"   INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Friendship_userAId_fkey" FOREIGN KEY ("userAId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Friendship_userBId_fkey" FOREIGN KEY ("userBId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Friendship_userAId_userBId_key" ON "Friendship"("userAId", "userBId");
