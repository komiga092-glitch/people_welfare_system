import bcrypt from "bcrypt";

import { AppError } from "../utils/app-error.js";

import {
  activateUser,
  createUser,
  disableUser,
  findAllUsers,
  findLatestUserCode,
  findRoleByName,
  findUserByEmail,
  findUserById,
  findUserRecordById,
  updateUser,
} from "../repositories/user.repository.js";

import {
  generateNextUserCode,
  type CreatableUserRole,
} from "../utils/generate-user-code.js";

import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserStatusInput,
} from "../validators/user.validator.js";

const PASSWORD_SALT_ROUNDS = 12;

/**
 * Creates a new Staff or Super Admin account.
 */
export async function createNewUser(
  input: CreateUserInput,
  currentUserId: number,
) {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw new AppError(
      "Email address already exists.",
      409,
      "EMAIL_ALREADY_EXISTS",
    );
  }

  const role = await findRoleByName(input.roleName);

  if (!role) {
    throw new AppError(
      "The selected role does not exist.",
      404,
      "ROLE_NOT_FOUND",
    );
  }

  const latestUser = await findLatestUserCode(
    input.roleName,
  );

  const userCode = generateNextUserCode(
    input.roleName as CreatableUserRole,
    latestUser?.userCode,
  );

  const passwordHash = await bcrypt.hash(
    input.password,
    PASSWORD_SALT_ROUNDS,
  );

  const currentDate = new Date();
  const nextReviewDate = new Date(currentDate);

  nextReviewDate.setFullYear(
    nextReviewDate.getFullYear() + 3,
  );

  try {
    return await createUser({
      userCode,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      roleId: role.id,
      approvedById: currentUserId,
      approvedAt: currentDate,
      status: "ACTIVE",
      isActive: true,
      lastReviewAt: currentDate,
      nextReviewAt: nextReviewDate,
    });
  } catch (error) {
    /*
     * A unique constraint error may occur when two user accounts
     * are created at the same time with the same email or user code.
     */
    if (
      error instanceof Error &&
      error.message.includes("Unique constraint failed")
    ) {
      throw new AppError(
        "User code or email address already exists.",
        409,
        "USER_DUPLICATE",
      );
    }

    throw error;
  }
}

/**
 * Returns all users.
 */
export async function getUsers() {
  return findAllUsers();
}

/**
 * Returns a user by ID.
 */
export async function getUserById(userId: number) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND",
    );
  }

  return user;
}

/**
 * Updates the basic details of an existing user.
 */
export async function updateExistingUser(
  userId: number,
  input: UpdateUserInput,
) {
  const existingUser = await findUserRecordById(userId);

  if (!existingUser) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND",
    );
  }

  if (existingUser.status === "ANONYMIZED") {
    throw new AppError(
      "An anonymized user cannot be updated.",
      400,
      "USER_ANONYMIZED",
    );
  }

  if (
    input.email &&
    input.email !== existingUser.email
  ) {
    const userWithEmail = await findUserByEmail(
      input.email,
    );

    if (
      userWithEmail &&
      userWithEmail.id !== userId
    ) {
      throw new AppError(
        "Email address is already used by another user.",
        409,
        "EMAIL_ALREADY_EXISTS",
      );
    }
  }

  return updateUser(userId, input);
}

/**
 * Changes a user account status to ACTIVE or DISABLED.
 */
export async function changeUserStatus(
  userId: number,
  input: UpdateUserStatusInput,
  currentUserId: number,
) {
  if (userId === currentUserId) {
    throw new AppError(
      "You cannot change the status of your own account.",
      400,
      "SELF_STATUS_CHANGE_NOT_ALLOWED",
    );
  }

  const targetUser = await findUserRecordById(userId);

  if (!targetUser) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND",
    );
  }

  if (targetUser.status === "ANONYMIZED") {
    throw new AppError(
      "The status of an anonymized user cannot be changed.",
      400,
      "USER_ANONYMIZED",
    );
  }

  if (input.status === "ACTIVE") {
    if (
      targetUser.status === "ACTIVE" &&
      targetUser.isActive
    ) {
      throw new AppError(
        "User account is already active.",
        400,
        "USER_ALREADY_ACTIVE",
      );
    }

    return activateUser(
      userId,
      currentUserId,
    );
  }

  if (!input.reason) {
    throw new AppError(
      "A reason is required to disable a user account.",
      400,
      "DISABLE_REASON_REQUIRED",
    );
  }

  if (
    targetUser.status === "DISABLED" &&
    !targetUser.isActive
  ) {
    throw new AppError(
      "User account is already disabled.",
      400,
      "USER_ALREADY_DISABLED",
    );
  }

  return disableUser(
    userId,
    currentUserId,
    input.reason,
  );
}