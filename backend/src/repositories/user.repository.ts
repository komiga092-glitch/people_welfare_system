import { prisma } from "../config/prisma.js";

export type CreatableRoleName =
  | "STAFF"
  | "SUPER_ADMIN";

export interface CreateUserRepositoryData {
  userCode: string;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  roleId: number;
  approvedById: number;
  status: "ACTIVE" | "PENDING";
  isActive: boolean;
  approvedAt?: Date;
  lastReviewAt?: Date;
  nextReviewAt?: Date;
}

export interface UpdateUserRepositoryData {
  fullName?: string;
  email?: string;
  phone?: string | null;
}

/**
 * Password போன்ற sensitive fields API response-ல்
 * வராமல் இருக்க common select பயன்படுத்துகிறோம்.
 */
const safeUserSelect = {
  id: true,
  userCode: true,
  fullName: true,
  email: true,
  phone: true,
  status: true,
  isActive: true,
  mustChangePassword: true,
  approvedAt: true,
  joinedAt: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,

  role: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

/**
 * Email ஏற்கனவே database-ல் இருக்கிறதா என்று check செய்யும்.
 */
export async function findUserByEmail(
  email: string,
) {
  return prisma.user.findUnique({
    where: {
      email,
    },
  });
}

/**
 * ID மூலம் முழு user record-ஐ கண்டுபிடிக்கும்.
 *
 * Internal checks-க்கு இதைப் பயன்படுத்தலாம்.
 */
export async function findUserRecordById(
  userId: number,
) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
  });
}

/**
 * ID மூலம் safe user details மட்டும் return செய்யும்.
 *
 * passwordHash response-ல் வராது.
 */
export async function findUserById(
  userId: number,
) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },

    select: safeUserSelect,
  });
}

/**
 * STAFF அல்லது SUPER_ADMIN Role record-ஐ
 * Role table-லிருந்து கண்டுபிடிக்கும்.
 */
export async function findRoleByName(
  roleName: CreatableRoleName,
) {
  return prisma.role.findUnique({
    where: {
      name: roleName,
    },
  });
}

/**
 * குறிப்பிட்ட role-க்கான கடைசி userCode-ஐ கண்டுபிடிக்கும்.
 *
 * STAFF role:
 * STAFF-0001, STAFF-0002...
 *
 * SUPER_ADMIN role:
 * SUPERADMIN-0001, SUPERADMIN-0002...
 */
export async function findLatestUserCode(
  roleName: CreatableRoleName,
) {
  const prefix =
    roleName === "STAFF"
      ? "STAFF-"
      : "SUPERADMIN-";

  return prisma.user.findFirst({
    where: {
      userCode: {
        startsWith: prefix,
      },
    },

    orderBy: {
      userCode: "desc",
    },

    select: {
      userCode: true,
    },
  });
}

/**
 * புதிய Staff அல்லது Super Admin உருவாக்கும்.
 */
export async function createUser(
  data: CreateUserRepositoryData,
) {
  return prisma.user.create({
    data: {
      userCode: data.userCode,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      passwordHash: data.passwordHash,

      roleId: data.roleId,

      status: data.status,
      isActive: data.isActive,

      approvedById: data.approvedById,
      approvedAt: data.approvedAt,

      lastReviewAt: data.lastReviewAt,
      nextReviewAt: data.nextReviewAt,

      mustChangePassword: true,
    },

    select: safeUserSelect,
  });
}

/**
 * எல்லா users-ஐ latest-first order-ல் return செய்யும்.
 */
export async function findAllUsers() {
  return prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },

    select: safeUserSelect,
  });
}

/**
 * User basic information update செய்யும்.
 */
export async function updateUser(
  userId: number,
  data: UpdateUserRepositoryData,
) {
  return prisma.user.update({
    where: {
      id: userId,
    },

    data,

    select: safeUserSelect,
  });
}

/**
 * User account-ஐ ACTIVE status-க்கு மாற்றும்.
 */
export async function activateUser(
  userId: number,
  approvedById: number,
) {
  return prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      status: "ACTIVE",
      isActive: true,

      approvedById,
      approvedAt: new Date(),

      disabledAt: null,
      disabledById: null,
      disabledReason: null,

      failedLoginAttempts: 0,
      lockedUntil: null,
    },

    select: safeUserSelect,
  });
}

/**
 * User-ஐ database-லிருந்து delete செய்யாமல்
 * DISABLED status-க்கு மாற்றும்.
 *
 * இதுதான் soft disable.
 */
export async function disableUser(
  userId: number,
  disabledById: number,
  reason: string,
) {
  return prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      status: "DISABLED",
      isActive: false,

      disabledAt: new Date(),
      disabledById,
      disabledReason: reason,

      lockedUntil: null,
    },

    select: safeUserSelect,
  });
}