import {
  AidRequestStatus,
  AidType,
} from "../generated/prisma/client.js";

import { prisma } from "../config/prisma.js";

import type {
  CreateAidRequestInput,
  UpdateAidRequestInput,
} from "../validators/aid-request.validator.js";

type CreateAidRequestRepositoryInput =
  CreateAidRequestInput & {
    requestCode: string;
    requestedById: number;
  };

type UpdateAidRequestRepositoryInput =
  Omit<UpdateAidRequestInput, "personId">;

type ReviewAidRequestRepositoryInput = {
  status: AidRequestStatus;
  reviewedById: number;
  approvedAmount?: number;
  reviewComment?: string;
};

type CancelAidRequestRepositoryInput = {
  reviewedById: number;
  cancelReason: string;
};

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
} as const;

export const findAidRequestById = async (
  id: number,
) => {
  return prisma.aidRequest.findUnique({
    where: {
      id,
    },
    include: aidRequestInclude,
  });
};

export const findAidRequestByCode = async (
  requestCode: string,
) => {
  return prisma.aidRequest.findUnique({
    where: {
      requestCode,
    },
    include: aidRequestInclude,
  });
};

export const findLatestAidRequestCode =
  async () => {
    return prisma.aidRequest.findFirst({
      orderBy: {
        id: "desc",
      },
      select: {
        requestCode: true,
      },
    });
  };

export const createAidRequest = async (
  data: CreateAidRequestRepositoryInput,
) => {
  return prisma.aidRequest.create({
    data: {
      requestCode: data.requestCode,
      personId: data.personId,
      aidType: data.aidType as AidType,
      title: data.title,
      description: data.description,
      requestedAmount:
        data.requestedAmount ?? null,
      requestedById: data.requestedById,
    },
    include: aidRequestInclude,
  });
};

export const findAllAidRequests = async (
  status?: AidRequestStatus,
  aidType?: AidType,
  personId?: number,
) => {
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

export const updateAidRequest = async (
  id: number,
  data: UpdateAidRequestRepositoryInput,
) => {
  return prisma.aidRequest.update({
    where: {
      id,
    },

    data: {
      ...(data.aidType && {
        aidType: data.aidType as AidType,
      }),

      ...(data.title !== undefined && {
        title: data.title,
      }),

      ...(data.description !== undefined && {
        description: data.description,
      }),

      ...(data.requestedAmount !==
        undefined && {
        requestedAmount:
          data.requestedAmount,
      }),
    },

    include: aidRequestInclude,
  });
};

export const markAidRequestUnderReview =
  async (
    id: number,
    reviewedById: number,
    reviewComment?: string,
  ) => {
    return prisma.aidRequest.update({
      where: {
        id,
      },

      data: {
        status:
          AidRequestStatus.UNDER_REVIEW,

        reviewedById,

        reviewComment:
          reviewComment ?? null,

        reviewedAt: new Date(),
      },

      include: aidRequestInclude,
    });
  };

export const approveAidRequest = async (
  id: number,
  data: ReviewAidRequestRepositoryInput,
) => {
  return prisma.aidRequest.update({
    where: {
      id,
    },

    data: {
      status: AidRequestStatus.APPROVED,

      reviewedById: data.reviewedById,

      approvedAmount:
        data.approvedAmount ?? null,

      reviewComment:
        data.reviewComment ?? null,

      reviewedAt: new Date(),

      cancelledAt: null,
      cancelReason: null,
    },

    include: aidRequestInclude,
  });
};

export const rejectAidRequest = async (
  id: number,
  data: ReviewAidRequestRepositoryInput,
) => {
  return prisma.aidRequest.update({
    where: {
      id,
    },

    data: {
      status: AidRequestStatus.REJECTED,

      reviewedById: data.reviewedById,

      approvedAmount: null,

      reviewComment:
        data.reviewComment ?? null,

      reviewedAt: new Date(),

      completedAt: null,
      cancelledAt: null,
      cancelReason: null,
    },

    include: aidRequestInclude,
  });
};

export const cancelAidRequest = async (
  id: number,
  data: CancelAidRequestRepositoryInput,
) => {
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

export const completeAidRequest = async (
  id: number,
  reviewedById: number,
  reviewComment?: string,
) => {
  return prisma.aidRequest.update({
    where: {
      id,
    },

    data: {
      status: AidRequestStatus.COMPLETED,

      reviewedById,

      reviewComment:
        reviewComment ?? undefined,

      completedAt: new Date(),

      cancelledAt: null,
      cancelReason: null,
    },

    include: aidRequestInclude,
  });
};