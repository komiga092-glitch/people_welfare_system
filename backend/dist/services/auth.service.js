import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/app-error.js";
import { generateAccessToken } from "../utils/jwt.js";
export async function loginUser(input) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: {
            email: normalizedEmail,
        },
        include: {
            role: true,
        },
    });
    /*
     * Email தவறாக இருந்தாலும் password தவறாக இருந்தாலும்
     * ஒரே பொதுவான message கொடுக்கிறோம்.
     */
    if (!user) {
        throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }
    if (!user.isActive || user.status !== "ACTIVE") {
        throw new AppError("Your account is not active", 403, "ACCOUNT_INACTIVE");
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw new AppError("Your account is temporarily locked. Try again later.", 423, "ACCOUNT_LOCKED");
    }
    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
        const failedAttempts = user.failedLoginAttempts + 1;
        const shouldLockAccount = failedAttempts >= 5;
        await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                failedLoginAttempts: shouldLockAccount
                    ? 0
                    : failedAttempts,
                lockedUntil: shouldLockAccount
                    ? new Date(Date.now() + 15 * 60 * 1000)
                    : null,
            },
        });
        throw new AppError(shouldLockAccount
            ? "Account temporarily locked because of repeated failed login attempts"
            : "Invalid email or password", shouldLockAccount ? 423 : 401, shouldLockAccount
            ? "ACCOUNT_LOCKED"
            : "INVALID_CREDENTIALS");
    }
    const updatedUser = await prisma.user.update({
        where: {
            id: user.id,
        },
        data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
        },
    });
    const accessToken = generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role.name,
    });
    return {
        accessToken,
        user: {
            id: updatedUser.id,
            userCode: updatedUser.userCode,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            role: user.role.name,
            status: updatedUser.status,
            mustChangePassword: updatedUser.mustChangePassword,
        },
    };
}
export async function getAuthenticatedUser(userId) {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        include: {
            role: true,
        },
    });
    if (!user) {
        throw new AppError("Authenticated user no longer exists", 404, "USER_NOT_FOUND");
    }
    if (!user.isActive || user.status !== "ACTIVE") {
        throw new AppError("Your account is not active", 403, "ACCOUNT_INACTIVE");
    }
    return {
        id: user.id,
        userCode: user.userCode,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
        status: user.status,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: user.lastLoginAt,
    };
}
