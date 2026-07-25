import { createPersonService, getAllPersonsService, getPersonByIdService, updatePersonService, updatePersonStatusService, } from "../services/person.service.js";
import { createPersonSchema, personIdParamSchema, updatePersonSchema, updatePersonStatusSchema, } from "../validators/person.validator.js";
/**
 * Creates a new person.
 */
export const createPersonController = async (req, res, next) => {
    try {
        const input = createPersonSchema.parse(req.body);
        if (!req.authUser) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        const person = await createPersonService(input, req.authUser.userId);
        return res.status(201).json({
            success: true,
            message: "Person record created successfully.",
            data: {
                person,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Returns all persons.
 */
export const getPersonsController = async (_req, res, next) => {
    try {
        const persons = await getAllPersonsService();
        return res.status(200).json({
            success: true,
            message: "Person records retrieved successfully.",
            data: {
                persons,
                total: persons.length,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Returns one person by ID.
 */
export const getPersonByIdController = async (req, res, next) => {
    try {
        const params = personIdParamSchema.parse(req.params);
        const person = await getPersonByIdService(params.id);
        return res.status(200).json({
            success: true,
            message: "Person record retrieved successfully.",
            data: {
                person,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Updates a person.
 */
export const updatePersonController = async (req, res, next) => {
    try {
        const params = personIdParamSchema.parse(req.params);
        const input = updatePersonSchema.parse(req.body);
        const person = await updatePersonService(params.id, input);
        return res.status(200).json({
            success: true,
            message: "Person record updated successfully.",
            data: {
                person,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Updates a person's status.
 */
export const updatePersonStatusController = async (req, res, next) => {
    try {
        const params = personIdParamSchema.parse(req.params);
        const input = updatePersonStatusSchema.parse(req.body);
        if (!req.authUser) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        const person = await updatePersonStatusService(params.id, input, req.authUser.userId);
        return res.status(200).json({
            success: true,
            message: "Person status updated successfully.",
            data: {
                person,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
