import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function generateAccessToken(payload) {
    const options = {
        expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    };
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}
export function verifyAccessToken(token) {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (typeof decoded === "string" ||
        typeof decoded.userId !== "number" ||
        typeof decoded.email !== "string" ||
        typeof decoded.role !== "string") {
        throw new Error("Invalid access token payload");
    }
    return decoded;
}
