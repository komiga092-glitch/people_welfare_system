import { activatePerson, createPerson, deactivatePerson, disablePerson, findAllPersons, findLatestPersonCode, findPersonByEmail, findPersonById, findPersonByNic, updatePerson, } from "../repositories/person.repository.js";
import { generatePersonCode } from "../utils/generate-person-code.js";
/**
 * Creates a new Error object with an HTTP status code.
 */
const createServiceError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};
/**
 * Converts a YYYY-MM-DD string into a JavaScript Date.
 */
const convertDateOfBirth = (dateOfBirth) => {
    if (!dateOfBirth) {
        return undefined;
    }
    return new Date(`${dateOfBirth}T00:00:00.000Z`);
};
/**
 * Creates a new person record.
 */
export const createPersonService = async (input, registeredById) => {
    if (input.email) {
        const existingPersonByEmail = await findPersonByEmail(input.email);
        if (existingPersonByEmail) {
            throw createServiceError("A person with this email address already exists.", 409);
        }
    }
    if (input.nic) {
        const existingPersonByNic = await findPersonByNic(input.nic);
        if (existingPersonByNic) {
            throw createServiceError("A person with this NIC number already exists.", 409);
        }
    }
    const latestPerson = await findLatestPersonCode();
    const personCode = generatePersonCode(latestPerson?.personCode ?? null);
    const person = await createPerson({
        ...input,
        personCode,
        registeredById,
        dateOfBirth: convertDateOfBirth(input.dateOfBirth),
    });
    return person;
};
/**
 * Returns all person records.
 */
export const getAllPersonsService = async () => {
    return findAllPersons();
};
/**
 * Returns one person by ID.
 */
export const getPersonByIdService = async (id) => {
    const person = await findPersonById(id);
    if (!person) {
        throw createServiceError("Person record was not found.", 404);
    }
    return person;
};
/**
 * Updates an existing person.
 */
export const updatePersonService = async (id, input) => {
    const existingPerson = await findPersonById(id);
    if (!existingPerson) {
        throw createServiceError("Person record was not found.", 404);
    }
    if (input.email && input.email !== existingPerson.email) {
        const personWithSameEmail = await findPersonByEmail(input.email);
        if (personWithSameEmail && personWithSameEmail.id !== id) {
            throw createServiceError("A person with this email address already exists.", 409);
        }
    }
    if (input.nic && input.nic !== existingPerson.nic) {
        const personWithSameNic = await findPersonByNic(input.nic);
        if (personWithSameNic && personWithSameNic.id !== id) {
            throw createServiceError("A person with this NIC number already exists.", 409);
        }
    }
    return updatePerson(id, {
        ...input,
        dateOfBirth: input.dateOfBirth !== undefined
            ? convertDateOfBirth(input.dateOfBirth)
            : undefined,
    });
};
/**
 * Updates a person's account status.
 */
export const updatePersonStatusService = async (id, input, actionPerformedById) => {
    const existingPerson = await findPersonById(id);
    if (!existingPerson) {
        throw createServiceError("Person record was not found.", 404);
    }
    if (input.status === "ACTIVE") {
        return activatePerson(id);
    }
    if (input.status === "INACTIVE") {
        return deactivatePerson(id);
    }
    if (input.status === "DISABLED") {
        if (!input.reason) {
            throw createServiceError("A reason is required when disabling a person.", 400);
        }
        return disablePerson(id, actionPerformedById, input.reason);
    }
    throw createServiceError("Invalid person status.", 400);
};
