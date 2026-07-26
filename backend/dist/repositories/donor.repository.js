import { DonorStatus, } from "../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
const donorInclude = {
    registeredBy: {
        select: {
            id: true,
            userCode: true,
            fullName: true,
            email: true,
        },
    },
    disabledBy: {
        select: {
            id: true,
            userCode: true,
            fullName: true,
            email: true,
        },
    },
};
/**
 * Finds a donor by database ID.
 */
export const findDonorById = async (id) => {
    return prisma.donor.findUnique({
        where: {
            id,
        },
        include: donorInclude,
    });
};
/**
 * Finds a donor by donor code.
 */
export const findDonorByCode = async (donorCode) => {
    return prisma.donor.findUnique({
        where: {
            donorCode,
        },
        include: donorInclude,
    });
};
/**
 * Finds a donor by email address.
 */
export const findDonorByEmail = async (email) => {
    return prisma.donor.findUnique({
        where: {
            email,
        },
    });
};
/**
 * Finds an individual donor by NIC number.
 */
export const findDonorByNic = async (nic) => {
    return prisma.donor.findUnique({
        where: {
            nic,
        },
    });
};
/**
 * Finds an organization donor by registration number.
 */
export const findDonorByRegistrationNumber = async (registrationNumber) => {
    return prisma.donor.findUnique({
        where: {
            registrationNumber,
        },
    });
};
/**
 * Finds the most recently created donor code.
 */
export const findLatestDonorCode = async () => {
    return prisma.donor.findFirst({
        orderBy: {
            id: "desc",
        },
        select: {
            donorCode: true,
        },
    });
};
/**
 * Creates a new donor record.
 */
export const createDonor = async (data) => {
    return prisma.donor.create({
        data: {
            donorCode: data.donorCode,
            donorType: data.donorType,
            fullName: data.fullName ?? null,
            organizationName: data.organizationName ?? null,
            contactPerson: data.contactPerson ?? null,
            email: data.email ?? null,
            phone: data.phone,
            nic: data.nic ?? null,
            registrationNumber: data.registrationNumber ?? null,
            address: data.address ?? null,
            city: data.city ?? null,
            district: data.district ?? null,
            country: data.country ?? "Sri Lanka",
            status: DonorStatus.ACTIVE,
            isActive: true,
            registeredById: data.registeredById,
        },
        include: donorInclude,
    });
};
/**
 * Returns donors with optional filters.
 */
export const findAllDonors = async (donorType, status, city) => {
    return prisma.donor.findMany({
        where: {
            ...(donorType && {
                donorType,
            }),
            ...(status && {
                status,
            }),
            ...(city && {
                city: {
                    contains: city,
                },
            }),
        },
        include: donorInclude,
        orderBy: {
            createdAt: "desc",
        },
    });
};
/**
 * Updates an existing donor record.
 */
export const updateDonor = async (id, data) => {
    return prisma.donor.update({
        where: {
            id,
        },
        data: {
            ...(data.donorType !== undefined && {
                donorType: data.donorType,
            }),
            ...(data.fullName !== undefined && {
                fullName: data.fullName ?? null,
            }),
            ...(data.organizationName !==
                undefined && {
                organizationName: data.organizationName ?? null,
            }),
            ...(data.contactPerson !==
                undefined && {
                contactPerson: data.contactPerson ?? null,
            }),
            ...(data.email !== undefined && {
                email: data.email ?? null,
            }),
            ...(data.phone !== undefined && {
                phone: data.phone,
            }),
            ...(data.nic !== undefined && {
                nic: data.nic ?? null,
            }),
            ...(data.registrationNumber !==
                undefined && {
                registrationNumber: data.registrationNumber ?? null,
            }),
            ...(data.address !== undefined && {
                address: data.address ?? null,
            }),
            ...(data.city !== undefined && {
                city: data.city ?? null,
            }),
            ...(data.district !== undefined && {
                district: data.district ?? null,
            }),
            ...(data.country !== undefined && {
                country: data.country,
            }),
        },
        include: donorInclude,
    });
};
/**
 * Activates a donor record.
 */
export const activateDonor = async (id) => {
    return prisma.donor.update({
        where: {
            id,
        },
        data: {
            status: DonorStatus.ACTIVE,
            isActive: true,
            disabledById: null,
            disabledReason: null,
            disabledAt: null,
        },
        include: donorInclude,
    });
};
/**
 * Marks a donor as inactive.
 */
export const deactivateDonor = async (id) => {
    return prisma.donor.update({
        where: {
            id,
        },
        data: {
            status: DonorStatus.INACTIVE,
            isActive: false,
            disabledById: null,
            disabledReason: null,
            disabledAt: null,
        },
        include: donorInclude,
    });
};
/**
 * Disables a donor record.
 */
export const disableDonor = async (id, disabledById, reason) => {
    return prisma.donor.update({
        where: {
            id,
        },
        data: {
            status: DonorStatus.DISABLED,
            isActive: false,
            disabledById,
            disabledReason: reason,
            disabledAt: new Date(),
        },
        include: donorInclude,
    });
};
