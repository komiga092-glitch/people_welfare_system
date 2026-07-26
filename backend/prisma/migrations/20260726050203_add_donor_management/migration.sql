-- CreateTable
CREATE TABLE `Donor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `donorCode` VARCHAR(191) NOT NULL,
    `donorType` ENUM('INDIVIDUAL', 'ORGANIZATION') NOT NULL,
    `fullName` VARCHAR(191) NULL,
    `organizationName` VARCHAR(191) NULL,
    `contactPerson` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NOT NULL,
    `nic` VARCHAR(191) NULL,
    `registrationNumber` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'Sri Lanka',
    `status` ENUM('ACTIVE', 'INACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `registeredById` INTEGER NOT NULL,
    `disabledById` INTEGER NULL,
    `disabledReason` VARCHAR(191) NULL,
    `disabledAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Donor_donorCode_key`(`donorCode`),
    UNIQUE INDEX `Donor_email_key`(`email`),
    UNIQUE INDEX `Donor_nic_key`(`nic`),
    UNIQUE INDEX `Donor_registrationNumber_key`(`registrationNumber`),
    INDEX `Donor_donorType_idx`(`donorType`),
    INDEX `Donor_status_idx`(`status`),
    INDEX `Donor_registeredById_idx`(`registeredById`),
    INDEX `Donor_disabledById_idx`(`disabledById`),
    INDEX `Donor_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Donor` ADD CONSTRAINT `Donor_registeredById_fkey` FOREIGN KEY (`registeredById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Donor` ADD CONSTRAINT `Donor_disabledById_fkey` FOREIGN KEY (`disabledById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
