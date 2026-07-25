import { AidRequestStatus, } from "../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
const aidRequestInclude = {
    person: {
        select: {
            id: true,
            personCode: true,
            fullName: true,
            email: true,
            phone: true,
            nic: true,
            status: true,
        },
    },
    requestedBy: {
        select: {
            id: true,
            userCode: true,
            fullName: true,
            email: true,
        },
    },
    reviewedBy: {
        select: {
            id: true,
            userCode: true,
            fullName: true,
            email: true,
        },
    },
};
export const findAidRequestById = async (id) => {
    return prisma.aidRequest.findUnique({
        where: {
            id,
        },
        include: aidRequestInclude,
    });
};
export const findAidRequestByCode = async (requestCode) => {
    return prisma.aidRequest.findUnique({
        where: {
            requestCode,
        },
        include: aidRequestInclude,
    });
};
export const findLatestAidRequestCode = async () => {
    return prisma.aidRequest.findFirst({
        orderBy: {
            id: "desc",
        },
        select: {
            requestCode: true,
        },
    });
};
export const createAidRequest = async (data) => {
    return prisma.aidRequest.create({
        data: {
            requestCode: data.requestCode,
            personId: data.personId,
            aidType: data.aidType,
            title: data.title,
            description: data.description,
            requestedAmount: data.requestedAmount ?? null,
            requestedById: data.requestedById,
        },
        include: aidRequestInclude,
    });
};
export const findAllAidRequests = async (status, aidType, personId) => {
    return prisma.aidRequest.findMany({
        where: {
            ...(status && {
                status,
            }),
            ...(aidType && {
                aidType,
            }),
            ...(personId && {
                personId,
            }),
        },
        include: aidRequestInclude,
        orderBy: {
            createdAt: "desc",
        },
    });
};
export const updateAidRequest = async (id, data) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            ...(data.aidType && {
                aidType: data.aidType,
            }),
            ...(data.title !== undefined && {
                title: data.title,
            }),
            ...(data.description !== undefined && {
                description: data.description,
            }),
            ...(data.requestedAmount !==
                undefined && {
                requestedAmount: data.requestedAmount,
            }),
        },
        include: aidRequestInclude,
    });
};
export const markAidRequestUnderReview = async (id, reviewedById, reviewComment) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            status: AidRequestStatus.UNDER_REVIEW,
            reviewedById,
            reviewComment: reviewComment ?? null,
            reviewedAt: new Date(),
        },
        include: aidRequestInclude,
    });
};
export const approveAidRequest = async (id, data) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            status: AidRequestStatus.APPROVED,
            reviewedById: data.reviewedById,
            approvedAmount: data.approvedAmount ?? null,
            reviewComment: data.reviewComment ?? null,
            reviewedAt: new Date(),
            cancelledAt: null,
            cancelReason: null,
        },
        include: aidRequestInclude,
    });
};
export const rejectAidRequest = async (id, data) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            status: AidRequestStatus.REJECTED,
            reviewedById: data.reviewedById,
            approvedAmount: null,
            reviewComment: data.reviewComment ?? null,
            reviewedAt: new Date(),
            completedAt: null,
            cancelledAt: null,
            cancelReason: null,
        },
        include: aidRequestInclude,
    });
};
export const cancelAidRequest = async (id, data) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            status: AidRequestStatus.CANCELLED,
            reviewedById: data.reviewedById,
            approvedAmount: null,
            cancelReason: data.cancelReason,
            cancelledAt: new Date(),
            completedAt: null,
        },
        include: aidRequestInclude,
    });
};
export const completeAidRequest = async (id, reviewedById, reviewComment) => {
    return prisma.aidRequest.update({
        where: {
            id,
        },
        data: {
            status: AidRequestStatus.COMPLETED,
            reviewedById,
            reviewComment: reviewComment ?? undefined,
            completedAt: new Date(),
            cancelledAt: null,
            cancelReason: null,
        },
        include: aidRequestInclude,
    });
};
