-- CreateTable
CREATE TABLE "Album" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "artist" TEXT NOT NULL,
    "artUrl" TEXT,
    "score" REAL NOT NULL DEFAULT 5.0,
    "isInitial" BOOLEAN NOT NULL DEFAULT false,
    "initialLiked" BOOLEAN,
    "addedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Comparison" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "album1Id" TEXT NOT NULL,
    "album2Id" TEXT NOT NULL,
    "winnerId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Comparison_album1Id_fkey" FOREIGN KEY ("album1Id") REFERENCES "Album" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Comparison_album2Id_fkey" FOREIGN KEY ("album2Id") REFERENCES "Album" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Album_score_idx" ON "Album"("score");

-- CreateIndex
CREATE INDEX "Album_addedAt_idx" ON "Album"("addedAt");

-- CreateIndex
CREATE INDEX "Comparison_album1Id_idx" ON "Comparison"("album1Id");

-- CreateIndex
CREATE INDEX "Comparison_album2Id_idx" ON "Comparison"("album2Id");

-- CreateIndex
CREATE INDEX "Comparison_winnerId_idx" ON "Comparison"("winnerId");
