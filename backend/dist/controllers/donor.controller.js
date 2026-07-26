import { createDonorSchema, updateDonorSchema, updateDonorStatusSchema, } from "../validators/donor.validator.js";
import { createDonorService, getAllDonorsService, getDonorByIdService, updateDonorService, updateDonorStatusService, } from "../services/donor.service.js";
/**
 * Create donor
 */
export const createDonorController = async (req, res, next) => {
    try {
        const data = createDonorSchema.parse(req.body);
        const donor = await createDonorService(data, req.authUser.userId);
        return res.status(201).json({
            success: true,
            message: "Donor created successfully.",
            data: donor,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get all donors
 */
export const getAllDonorsController = async (req, res, next) => {
    try {
        const donorType = req.query
            .donorType;
        const status = req.query
            .status;
        const city = req.query.city;
        const donors = await getAllDonorsService(donorType, status, city);
        return res.json({
            success: true,
            count: donors.length,
            data: donors,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get donor by ID
 */
export const getDonorByIdController = async (req, res, next) => {
    try {
        const donor = await getDonorByIdService(Number(req.params.id));
        return res.json({
            success: true,
            data: donor,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Update donor
 */
export const updateDonorController = async (req, res, next) => {
    try {
        const data = updateDonorSchema.parse(req.body);
        const donor = await updateDonorService(Number(req.params.id), data);
        return res.json({
            success: true,
            message: "Donor updated successfully.",
            data: donor,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Update donor status
 */
export const updateDonorStatusController = async (req, res, next) => {
    try {
        const data = updateDonorStatusSchema.parse(req.body);
        const donor = await updateDonorStatusService(Number(req.params.id), data.status, req.authUser.userId, data.reason);
        return res.json({
            success: true,
            message: "Donor status updated successfully.",
            data: donor,
        });
    }
    catch (error) {
        next(error);
    }
};
