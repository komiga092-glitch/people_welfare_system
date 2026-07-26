import {
  DonorStatus,
  DonorType,
} from "../generated/prisma/client.js";

import {
  activateDonor,
  createDonor,
  deactivateDonor,
  disableDonor,
  findAllDonors,
  findDonorByEmail,
  findDonorById,
  findDonorByNic,
  findDonorByRegistrationNumber,
  findLatestDonorCode,
  updateDonor,
} from "../repositories/donor.repository.js";

import {
  generateDonorCode,
} from "../utils/generate-donor-code.js";

import type {
  CreateDonorInput,
  UpdateDonorInput,
} from "../validators/donor.validator.js";

type HttpError = Error & {
  statusCode?: number;
  code?: string;
};

/**
 * Creates an HTTP-friendly application error.
 */
const createHttpError = (
  message: string,
  statusCode: number,
  code: string,
): HttpError => {
  return Object.assign(
    new Error(message),
    {
      statusCode,
      code,
    },
  );
};

/**
 * Validates donor-type-specific fields.
 */
const validateDonorTypeFields = (
  data: {
    donorType: DonorType;
    fullName?: string | null;
    organizationName?: string | null;
    contactPerson?: string | null;
    nic?: string | null;
    registrationNumber?: string | null;
  },
) => {
  if (
    data.donorType ===
    DonorType.INDIVIDUAL
  ) {
    if (!data.fullName?.trim()) {
      throw createHttpError(
        "Full name is required for an individual donor.",
        400,
        "FULL_NAME_REQUIRED",
      );
    }

    if (data.organizationName) {
      throw createHttpError(
        "Organization name is not allowed for an individual donor.",
        400,
        "INVALID_ORGANIZATION_NAME",
      );
    }

    if (data.registrationNumber) {
      throw createHttpError(
        "Registration number is not allowed for an individual donor.",
        400,
        "INVALID_REGISTRATION_NUMBER",
      );
    }
  }

  if (
    data.donorType ===
    DonorType.ORGANIZATION
  ) {
    if (!data.organizationName?.trim()) {
      throw createHttpError(
        "Organization name is required for an organization donor.",
        400,
        "ORGANIZATION_NAME_REQUIRED",
      );
    }

    if (!data.contactPerson?.trim()) {
      throw createHttpError(
        "Contact person is required for an organization donor.",
        400,
        "CONTACT_PERSON_REQUIRED",
      );
    }

    if (!data.registrationNumber?.trim()) {
      throw createHttpError(
        "Registration number is required for an organization donor.",
        400,
        "REGISTRATION_NUMBER_REQUIRED",
      );
    }

    if (data.nic) {
      throw createHttpError(
        "NIC is not allowed for an organization donor.",
        400,
        "INVALID_NIC",
      );
    }
  }
};

/**
 * Checks duplicate unique donor fields.
 */
const validateUniqueDonorFields = async (
  data: {
    email?: string | null;
    nic?: string | null;
    registrationNumber?: string | null;
  },
  currentDonorId?: number,
) => {
  if (data.email) {
    const existingDonor =
      await findDonorByEmail(
        data.email,
      );

    if (
      existingDonor &&
      existingDonor.id !== currentDonorId
    ) {
      throw createHttpError(
        "A donor with this email already exists.",
        409,
        "DUPLICATE_DONOR_EMAIL",
      );
    }
  }

  if (data.nic) {
    const existingDonor =
      await findDonorByNic(
        data.nic,
      );

    if (
      existingDonor &&
      existingDonor.id !== currentDonorId
    ) {
      throw createHttpError(
        "A donor with this NIC already exists.",
        409,
        "DUPLICATE_DONOR_NIC",
      );
    }
  }

  if (data.registrationNumber) {
    const existingDonor =
      await findDonorByRegistrationNumber(
        data.registrationNumber,
      );

    if (
      existingDonor &&
      existingDonor.id !== currentDonorId
    ) {
      throw createHttpError(
        "A donor with this registration number already exists.",
        409,
        "DUPLICATE_REGISTRATION_NUMBER",
      );
    }
  }
};

/**
 * Creates a donor.
 */
export const createDonorService =
  async (
    data: CreateDonorInput,
    registeredById: number,
  ) => {
    validateDonorTypeFields({
      donorType:
        data.donorType as DonorType,
      fullName: data.fullName,
      organizationName:
        data.organizationName,
      contactPerson:
        data.contactPerson,
      nic: data.nic,
      registrationNumber:
        data.registrationNumber,
    });

    await validateUniqueDonorFields({
      email: data.email,
      nic: data.nic,
      registrationNumber:
        data.registrationNumber,
    });

    const latestDonor =
      await findLatestDonorCode();

    const donorCode =
      generateDonorCode(
        latestDonor?.donorCode,
      );

    return createDonor({
      ...data,
      donorCode,
      registeredById,
    });
  };

/**
 * Returns all donors with filters.
 */
export const getAllDonorsService =
  async (
    donorType?: DonorType,
    status?: DonorStatus,
    city?: string,
  ) => {
    return findAllDonors(
      donorType,
      status,
      city,
    );
  };

/**
 * Returns a donor by ID.
 */
export const getDonorByIdService =
  async (
    id: number,
  ) => {
    const donor =
      await findDonorById(id);

    if (!donor) {
      throw createHttpError(
        "Donor not found.",
        404,
        "DONOR_NOT_FOUND",
      );
    }

    return donor;
  };

/**
 * Updates donor details.
 */
export const updateDonorService =
  async (
    id: number,
    data: UpdateDonorInput,
  ) => {
    const existingDonor =
      await findDonorById(id);

    if (!existingDonor) {
      throw createHttpError(
        "Donor not found.",
        404,
        "DONOR_NOT_FOUND",
      );
    }

    if (
      existingDonor.status ===
      DonorStatus.DISABLED
    ) {
      throw createHttpError(
        "A disabled donor cannot be updated.",
        400,
        "DISABLED_DONOR_UPDATE_BLOCKED",
      );
    }

    const finalDonorType =
      (
        data.donorType ??
        existingDonor.donorType
      ) as DonorType;

    const finalData = {
      donorType: finalDonorType,

      fullName:
        data.fullName !== undefined
          ? data.fullName
          : existingDonor.fullName,

      organizationName:
        data.organizationName !==
        undefined
          ? data.organizationName
          : existingDonor.organizationName,

      contactPerson:
        data.contactPerson !==
        undefined
          ? data.contactPerson
          : existingDonor.contactPerson,

      nic:
        data.nic !== undefined
          ? data.nic
          : existingDonor.nic,

      registrationNumber:
        data.registrationNumber !==
        undefined
          ? data.registrationNumber
          : existingDonor.registrationNumber,
    };

    validateDonorTypeFields(
      finalData,
    );

    await validateUniqueDonorFields(
      {
        email:
          data.email !== undefined
            ? data.email
            : existingDonor.email,

        nic: finalData.nic,

        registrationNumber:
          finalData.registrationNumber,
      },
      id,
    );

    return updateDonor(
      id,
      data,
    );
  };

/**
 * Changes donor status.
 */
export const updateDonorStatusService =
  async (
    id: number,
    status: DonorStatus,
    currentUserId: number,
    reason?: string,
  ) => {
    const existingDonor =
      await findDonorById(id);

    if (!existingDonor) {
      throw createHttpError(
        "Donor not found.",
        404,
        "DONOR_NOT_FOUND",
      );
    }

    if (
      existingDonor.status === status
    ) {
      throw createHttpError(
        `Donor is already ${status.toLowerCase()}.`,
        400,
        "DONOR_STATUS_UNCHANGED",
      );
    }

    switch (status) {
      case DonorStatus.ACTIVE:
        return activateDonor(id);

      case DonorStatus.INACTIVE:
        return deactivateDonor(id);

      case DonorStatus.DISABLED:
        if (!reason?.trim()) {
          throw createHttpError(
            "A reason is required to disable a donor.",
            400,
            "DISABLE_REASON_REQUIRED",
          );
        }

        return disableDonor(
          id,
          currentUserId,
          reason,
        );

      default:
        throw createHttpError(
          "Invalid donor status.",
          400,
          "INVALID_DONOR_STATUS",
        );
    }
  };