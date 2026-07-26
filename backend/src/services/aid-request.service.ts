import {
  AidRequestStatus,
  AidType,
} from "../generated/prisma/client.js";

import {
  createAidRequest,
  findAidRequestById,
  findAllAidRequests,
  findLatestAidRequestCode,
  updateAidRequest,
  markAidRequestUnderReview,
  approveAidRequest,
  rejectAidRequest,
  cancelAidRequest,
  completeAidRequest,
} from "../repositories/aid-request.repository.js";

import {
  findPersonById,
} from "../repositories/person.repository.js";
import { AppError } from "../utils/app-error.js";

import {
  generateAidRequestCode,
} from "../utils/generate-aid-request-code.js";

import type {
  CreateAidRequestInput,
  UpdateAidRequestInput,
  UpdateAidRequestStatusInput,
} from "../validators/aid-request.validator.js";

export const createAidRequestService = async (
  data: CreateAidRequestInput,
  requestedById: number,
) => {
  const person = await findPersonById(data.personId);

  if (!person) {
    throw Object.assign(new Error("Person not found."), {
      statusCode: 404,
    });
  }

  if (!person.isActive) {
    throw Object.assign(
      new Error(
        "Cannot create an aid request for an inactive person.",
      ),
      {
        statusCode: 400,
      },
    );
  }

  const latestRequest =
    await findLatestAidRequestCode();

  const requestCode =
    generateAidRequestCode(
      latestRequest?.requestCode,
    );

  return createAidRequest({
    ...data,
    requestCode,
    requestedById,
  });
};

export const getAllAidRequestsService = async (
  status?: AidRequestStatus,
  aidType?: AidType,
  personId?: number,
) => {
  return findAllAidRequests(
    status,
    aidType,
    personId,
  );
};

export const getAidRequestByIdService = async (
  id: number,
) => {
  const aidRequest =
    await findAidRequestById(id);

  if (!aidRequest) {
    throw Object.assign(
      new Error("Aid request not found."),
      {
        statusCode: 404,
      },
    );
  }

  return aidRequest;
};

export const updateAidRequestService = async (
  id: number,
  data: UpdateAidRequestInput,
) => {
  const aidRequest =
    await findAidRequestById(id);

  if (!aidRequest) {
    throw Object.assign(
      new Error("Aid request not found."),
      {
        statusCode: 404,
      },
    );
  }

  if (
    aidRequest.status ===
      AidRequestStatus.APPROVED ||
    aidRequest.status ===
      AidRequestStatus.COMPLETED
  ) {
    throw new AppError(
  "Approved or completed aid requests cannot be modified.",
  400,
  "AID_REQUEST_NOT_MODIFIABLE",
);
  }

  return updateAidRequest(id, data);
};

export const updateAidRequestStatusService = async (
  id: number,
  data: UpdateAidRequestStatusInput,
  reviewedById: number,
) => {
  const aidRequest =
    await findAidRequestById(id);

  if (!aidRequest) {
    throw Object.assign(
      new Error("Aid request not found."),
      {
        statusCode: 404,
      },
    );
  }

  switch (data.status) {
    case AidRequestStatus.UNDER_REVIEW:
      if (
        aidRequest.status !==
        AidRequestStatus.PENDING
      ) {
        throw Object.assign(
          new Error(
            "Only pending aid requests can be moved under review.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      return markAidRequestUnderReview(
        id,
        reviewedById,
        data.reviewComment,
      );

    case AidRequestStatus.APPROVED:
      if (
        aidRequest.status !==
          AidRequestStatus.PENDING &&
        aidRequest.status !==
          AidRequestStatus.UNDER_REVIEW
      ) {
        throw Object.assign(
          new Error(
            "Only pending or under-review aid requests can be approved.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      if (
        data.approvedAmount === undefined
      ) {
        throw Object.assign(
          new Error(
            "Approved amount is required when approving an aid request.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      if (
        aidRequest.requestedAmount !==
          null &&
        data.approvedAmount >
          Number(
            aidRequest.requestedAmount,
          )
      ) {
        throw Object.assign(
          new Error(
            "Approved amount cannot exceed the requested amount.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      return approveAidRequest(id, {
        status:
          AidRequestStatus.APPROVED,
        reviewedById,
        approvedAmount:
          data.approvedAmount,
        reviewComment:
          data.reviewComment,
      });

    case AidRequestStatus.REJECTED:
      if (
        aidRequest.status !==
          AidRequestStatus.PENDING &&
        aidRequest.status !==
          AidRequestStatus.UNDER_REVIEW
      ) {
        throw Object.assign(
          new Error(
            "Only pending or under-review aid requests can be rejected.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      if (!data.reviewComment) {
        throw Object.assign(
          new Error(
            "Review comment is required when rejecting an aid request.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      return rejectAidRequest(id, {
        status:
          AidRequestStatus.REJECTED,
        reviewedById,
        reviewComment:
          data.reviewComment,
      });

    case AidRequestStatus.CANCELLED:
      if (
        aidRequest.status ===
          AidRequestStatus.COMPLETED ||
        aidRequest.status ===
          AidRequestStatus.CANCELLED
      ) {
        throw Object.assign(
          new Error(
            "Completed or already cancelled aid requests cannot be cancelled.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      if (!data.cancelReason) {
        throw Object.assign(
          new Error(
            "Cancellation reason is required.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      return cancelAidRequest(id, {
        reviewedById,
        cancelReason:
          data.cancelReason,
      });

    case AidRequestStatus.COMPLETED:
      if (
        aidRequest.status !==
        AidRequestStatus.APPROVED
      ) {
        throw Object.assign(
          new Error(
            "Only approved aid requests can be marked as completed.",
          ),
          {
            statusCode: 400,
          },
        );
      }

      return completeAidRequest(
        id,
        reviewedById,
        data.reviewComment,
      );

    default:
      throw Object.assign(
        new Error(
          "Invalid aid request status.",
        ),
        {
          statusCode: 400,
        },
      );
  }
};