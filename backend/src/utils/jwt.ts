import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

import { env } from "../config/env.js";

export interface AccessTokenPayload extends JwtPayload {
  userId: number;
  email: string;
  role: string;
}

export function generateAccessToken(
  payload: Omit<AccessTokenPayload, "iat" | "exp">,
): string {
  const options: SignOptions = {
    expiresIn:
      env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function verifyAccessToken(
  token: string,
): AccessTokenPayload {
  const decoded = jwt.verify(
    token,
    env.JWT_ACCESS_SECRET,
  );

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "number" ||
    typeof decoded.email !== "string" ||
    typeof decoded.role !== "string"
  ) {
    throw new Error("Invalid access token payload");
  }

  return decoded as AccessTokenPayload;
}