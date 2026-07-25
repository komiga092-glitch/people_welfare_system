import { prisma } from "../config/prisma.js";
/**
 * Finds a person by email address.
 */
export const findPersonByEmail = async (email) => {
    return prisma.person.findUnique({
        where: {
            email,
        },
    });
};
/**
 * Finds a person by NIC number.
 */
export const findPersonByNic = async (nic) => {
    return prisma.person.findUnique({
        where: {
            nic,
        },
    });
};
/**
 * Finds a person by database ID.
 */
export const findPersonById = async (id) => {
    return prisma.person.findUnique({
        where: {
            id,
        },
        include: {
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
        },
    });
};
/**
 * Finds the most recently created person code.
 */
export const findLatestPersonCode = async () => {
    return prisma.person.findFirst({
        orderBy: {
            id: "desc",
        },
        select: {
            personCode: true,
        },
    });
};
/**
 * Creates a new person record.
 */
export const createPerson = async (data) => {
    return prisma.person.create({
        data: {
            personCode: data.personCode,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            nic: data.nic,
            gender: data.gender,
            dateOfBirth: data.dateOfBirth,
            address: data.address,
            city: data.city,
            district: data.district,
            country: data.country ?? "Sri Lanka",
            occupation: data.occupation,
            monthlyIncome: data.monthlyIncome,
            registeredById: data.registeredById,
            status: "ACTIVE",
            isActive: true,
        },
        include: {
            registeredBy: {
                select: {
                    id: true,
                    userCode: true,
                    fullName: true,
                    email: true,
                },
            },
        },
    });
};
/**
 * Returns all person records.
 */
export const findAllPersons = async () => {
    return prisma.person.findMany({
        orderBy: {
            createdAt: "desc",
        },
        include: {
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
        },
    });
};
/**
 * Updates an existing person record.
 */
export const updatePerson = async (id, data) => {
    return prisma.person.update({
        where: {
            id,
        },
        data: {
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            nic: data.nic,
            gender: data.gender,
            dateOfBirth: data.dateOfBirth,
            address: data.address,
            city: data.city,
            district: data.district,
            country: data.country,
            occupation: data.occupation,
            monthlyIncome: data.monthlyIncome,
        },
        include: {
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
        },
    });
};
/**
 * Disables a person record.
 */
export const disablePerson = async (id, disabledById, reason) => {
    return prisma.person.update({
        where: {
            id,
        },
        data: {
            status: "DISABLED",
            isActive: false,
            disabledAt: new Date(),
            disabledById,
            disabledReason: reason,
        },
        include: {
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
        },
    });
};
/**
 * Activates a person record.
 */
export const activatePerson = async (id) => {
    return prisma.person.update({
        where: {
            id,
        },
        data: {
            status: "ACTIVE",
            isActive: true,
            disabledAt: null,
            disabledById: null,
            disabledReason: null,
        },
        include: {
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
        },
    });
};
/**
 * Changes a person record to inactive status.
 */
export const deactivatePerson = async (id) => {
    return prisma.person.update({
        where: {
            id,
        },
        data: {
            status: "INACTIVE",
            isActive: false,
            disabledAt: null,
            disabledById: null,
            disabledReason: null,
        },
        include: {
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
        },
    });
};
