-- CreateTable
CREATE TABLE "site_view" (
    "id" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_view_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "site_view_ipHash_date_key" ON "site_view"("ipHash", "date");

-- CreateIndex
CREATE INDEX "site_view_date_idx" ON "site_view"("date");
