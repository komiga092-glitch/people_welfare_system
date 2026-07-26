import { createAidRequestService, getAllAidRequestsService, getAidRequestByIdService, updateAidRequestService, updateAidRequestStatusService, } from "../services/aid-request.service.js";
import { createAidRequestSchema, updateAidRequestSchema, updateAidRequestStatusSchema, } from "../validators/aid-request.validator.js";
export const createAidRequestController = async (req, res, next) => {
    try {
        const validatedData = createAidRequestSchema.parse(req.body);
        const aidRequest = await createAidRequestService(validatedData, req.authUser.userId);
        return res.status(201).json({
            success: true,
            message: "Aid request created successfully.",
            data: {
                aidRequest,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
export const getAllAidRequestsController = async (req, res, next) => {
    try {
        const status = req.query.status;
        const aidType = req.query.aidType;
        const personId = req.query.personId
            ? Number(req.query.personId)
            : undefined;
        if (req.query.personId &&
            (!Number.isInteger(personId) ||
                personId <= 0)) {
            return res.status(400).json({
                success: false,
                message: "Person ID must be a positive integer.",
            });
        }
        const aidRequests = await getAllAidRequestsService(status, aidType, personId);
        return res.status(200).json({
            success: true,
            message: "Aid requests retrieved successfully.",
            data: {
                aidRequests,
                total: aidRequests.length,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
export const getAidRequestByIdController = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) ||
            id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Aid request ID must be a positive integer.",
            });
        }
        const aidRequest = await getAidRequestByIdService(id);
        return res.status(200).json({
            success: true,
            message: "Aid request retrieved successfully.",
            data: {
                aidRequest,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
export const updateAidRequestController = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) ||
            id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Aid request ID must be a positive integer.",
            });
        }
        const validatedData = updateAidRequestSchema.parse(req.body);
        const aidRequest = await updateAidRequestService(id, validatedData);
        return res.status(200).json({
            success: true,
            message: "Aid request updated successfully.",
            data: {
                aidRequest,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
export const updateAidRequestStatusController = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) ||
            id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Aid request ID must be a positive integer.",
            });
        }
        const validatedData = updateAidRequestStatusSchema.parse(req.body);
        const aidRequest = await updateAidRequestStatusService(id, validatedData, req.authUser.userId);
        return res.status(200).json({
            success: true,
            message: "Aid request status updated successfully.",
            data: {
                aidRequest,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
