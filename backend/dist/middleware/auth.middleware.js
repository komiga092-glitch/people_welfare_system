import { AppError } from "../utils/app-error.js";
import { verifyAccessToken } from "../utils/jwt.js";
export function authenticate(req, _res, next) {
    try {
        const authorizationHeader = req.headers.authorization;
        if (!authorizationHeader) {
            throw new AppError("Authorization header is required", 401, "TOKEN_REQUIRED");
        }
        const [scheme, token] = authorizationHeader.split(" ");
        if (scheme !== "Bearer" || !token) {
            throw new AppError("Authorization header must use Bearer token", 401, "INVALID_AUTH_HEADER");
        }
        const payload = verifyAccessToken(token);
        req.authUser = {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }
        next(new AppError("Invalid or expired access token", 401, "INVALID_TOKEN"));
    }
}
