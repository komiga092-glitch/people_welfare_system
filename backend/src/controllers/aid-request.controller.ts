import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  createAidRequestService,
  getAllAidRequestsService,
  getAidRequestByIdService,
  updateAidRequestService,
  updateAidRequestStatusService,
} from "../services/aid-request.service.js";

import {
  createAidRequestSchema,
  updateAidRequestSchema,
  updateAidRequestStatusSchema,
} from "../validators/aid-request.validator.js";

import {
  AidRequestStatus,
  AidType,
} from "../generated/prisma/client.js";

export const createAidRequestController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData =
      createAidRequestSchema.parse(req.body);

    const aidRequest =
      await createAidRequestService(
        validatedData,
        req.authUser!.userId,
      );

    return res.status(201).json({
      success: true,
      message:
        "Aid request created successfully.",
      data: {
        aidRequest,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAidRequestsController =
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const status =
        req.query.status as
          | AidRequestStatus
          | undefined;

      const aidType =
        req.query.aidType as
          | AidType
          | undefined;

      const personId = req.query.personId
        ? Number(req.query.personId)
        : undefined;

      if (
        req.query.personId &&
        (!Number.isInteger(personId) ||
          personId! <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Person ID must be a positive integer.",
        });
      }

      const aidRequests =
        await getAllAidRequestsService(
          status,
          aidType,
          personId,
        );

      return res.status(200).json({
        success: true,
        message:
          "Aid requests retrieved successfully.",
        data: {
          aidRequests,
          total: aidRequests.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

export const getAidRequestByIdController =
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = Number(req.params.id);

      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Aid request ID must be a positive integer.",
        });
      }

      const aidRequest =
        await getAidRequestByIdService(id);

      return res.status(200).json({
        success: true,
        message:
          "Aid request retrieved successfully.",
        data: {
          aidRequest,
        },
      });
    } catch (error) {
      next(error);
    }
  };

export const updateAidRequestController =
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = Number(req.params.id);

      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Aid request ID must be a positive integer.",
        });
      }

      const validatedData =
        updateAidRequestSchema.parse(
          req.body,
        );

      const aidRequest =
        await updateAidRequestService(
          id,
          validatedData,
        );

      return res.status(200).json({
        success: true,
        message:
          "Aid request updated successfully.",
        data: {
          aidRequest,
        },
      });
    } catch (error) {
      next(error);
    }
  };

export const updateAidRequestStatusController =
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = Number(req.params.id);

      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Aid request ID must be a positive integer.",
        });
      }

      const validatedData =
        updateAidRequestStatusSchema.parse(
          req.body,
        );

      const aidRequest =
        await updateAidRequestStatusService(
          id,
          validatedData,
          req.authUser!.userId,
        );

      return res.status(200).json({
        success: true,
        message:
          "Aid request status updated successfully.",
        data: {
          aidRequest,
        },
      });
    } catch (error) {
      next(error);
    }
  };