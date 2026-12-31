-- CreateTable
CREATE TABLE "_AssignmentProducts" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AssignmentProducts_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_AssignmentProducts_B_index" ON "_AssignmentProducts"("B");

-- AddForeignKey
ALTER TABLE "_AssignmentProducts" ADD CONSTRAINT "_AssignmentProducts_A_fkey" FOREIGN KEY ("A") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AssignmentProducts" ADD CONSTRAINT "_AssignmentProducts_B_fkey" FOREIGN KEY ("B") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
