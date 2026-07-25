-- CreateTable
CREATE TABLE `AidRequest` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `requestCode` VARCHAR(191) NOT NULL,
    `personId` INTEGER NOT NULL,
    `aidType` ENUM('FINANCIAL', 'MEDICAL', 'EDUCATION', 'FOOD', 'HOUSING', 'EMERGENCY', 'OTHER') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `requestedAmount` DECIMAL(12, 2) NULL,
    `approvedAmount` DECIMAL(12, 2) NULL,
    `status` ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    `requestedById` INTEGER NOT NULL,
    `reviewedById` INTEGER NULL,
    `reviewComment` VARCHAR(191) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `cancelReason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AidRequest_requestCode_key`(`requestCode`),
    INDEX `AidRequest_personId_idx`(`personId`),
    INDEX `AidRequest_requestedById_idx`(`requestedById`),
    INDEX `AidRequest_reviewedById_idx`(`reviewedById`),
    INDEX `AidRequest_status_idx`(`status`),
    INDEX `AidRequest_aidType_idx`(`aidType`),
    INDEX `AidRequest_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AidRequest` ADD CONSTRAINT `AidRequest_personId_fkey` FOREIGN KEY (`personId`) REFERENCES `Person`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AidRequest` ADD CONSTRAINT `AidRequest_requestedById_fkey` FOREIGN KEY (`requestedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AidRequest` ADD CONSTRAINT `AidRequest_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
