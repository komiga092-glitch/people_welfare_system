-- CreateTable
CREATE TABLE `Person` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `personCode` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `nic` VARCHAR(191) NULL,
    `gender` VARCHAR(191) NULL,
    `dateOfBirth` DATETIME(3) NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'Sri Lanka',
    `occupation` VARCHAR(191) NULL,
    `monthlyIncome` DECIMAL(12, 2) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `registeredById` INTEGER NOT NULL,
    `disabledAt` DATETIME(3) NULL,
    `disabledById` INTEGER NULL,
    `disabledReason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Person_personCode_key`(`personCode`),
    UNIQUE INDEX `Person_email_key`(`email`),
    UNIQUE INDEX `Person_nic_key`(`nic`),
    INDEX `Person_registeredById_idx`(`registeredById`),
    INDEX `Person_disabledById_idx`(`disabledById`),
    INDEX `Person_fullName_idx`(`fullName`),
    INDEX `Person_phone_idx`(`phone`),
    INDEX `Person_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Person` ADD CONSTRAINT `Person_registeredById_fkey` FOREIGN KEY (`registeredById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Person` ADD CONSTRAINT `Person_disabledById_fkey` FOREIGN KEY (`disabledById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
