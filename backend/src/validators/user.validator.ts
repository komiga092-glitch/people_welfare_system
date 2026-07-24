export interface CreateUserInput {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  roleName: "SUPER_ADMIN" | "STAFF";
}

export interface UpdateUserInput {
  fullName?: string;
  email?: string;
  phone?: string | null;
}

export interface UpdateUserStatusInput {
  status: "ACTIVE" | "DISABLED";
  reason?: string;
}

export function validateCreateUserInput(
  body: unknown,
): CreateUserInput {
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const data = body as Record<string, unknown>;

  const fullName =
    typeof data.fullName === "string"
      ? data.fullName.trim()
      : "";

  const email =
    typeof data.email === "string"
      ? data.email.trim().toLowerCase()
      : "";

  const phone =
    typeof data.phone === "string"
      ? data.phone.trim()
      : undefined;

  const password =
    typeof data.password === "string"
      ? data.password
      : "";

  const roleName =
    typeof data.roleName === "string"
      ? data.roleName
      : "";

  if (!fullName) {
    throw new Error("Full name is required");
  }

  if (!email) {
    throw new Error("Email is required");
  }

  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new Error("Invalid email address");
  }

  if (password.length < 8) {
    throw new Error(
      "Password must contain at least 8 characters",
    );
  }

  const allowedRoles = [
    "SUPER_ADMIN",
    "STAFF",
  ] as const;

  if (
    !allowedRoles.includes(
      roleName as (typeof allowedRoles)[number],
    )
  ) {
    throw new Error(
      "Role must be SUPER_ADMIN or STAFF",
    );
  }

  return {
    fullName,
    email,
    phone: phone || undefined,
    password,
    roleName:
      roleName as CreateUserInput["roleName"],
  };
}

export function validateUpdateUserInput(
  body: unknown,
): UpdateUserInput {
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const data = body as Record<string, unknown>;

  const result: UpdateUserInput = {};

  if (data.fullName !== undefined) {
    if (
      typeof data.fullName !== "string" ||
      !data.fullName.trim()
    ) {
      throw new Error(
        "Full name must be a valid string",
      );
    }

    result.fullName = data.fullName.trim();
  }

  if (data.email !== undefined) {
    if (typeof data.email !== "string") {
      throw new Error(
        "Email must be a valid string",
      );
    }

    const email =
      data.email.trim().toLowerCase();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      throw new Error("Invalid email address");
    }

    result.email = email;
  }

  if (data.phone !== undefined) {
    if (data.phone === null) {
      result.phone = null;
    } else if (typeof data.phone === "string") {
      result.phone =
        data.phone.trim() || null;
    } else {
      throw new Error(
        "Phone must be a string or null",
      );
    }
  }

  if (Object.keys(result).length === 0) {
    throw new Error(
      "At least one field is required",
    );
  }

  return result;
}

export function validateUpdateUserStatusInput(
  body: unknown,
): UpdateUserStatusInput {
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const data = body as Record<string, unknown>;

  const status =
    typeof data.status === "string"
      ? data.status
      : "";

  const reason =
    typeof data.reason === "string"
      ? data.reason.trim()
      : undefined;

  const allowedStatuses = [
    "ACTIVE",
    "DISABLED",
  ] as const;

  if (
    !allowedStatuses.includes(
      status as (typeof allowedStatuses)[number],
    )
  ) {
    throw new Error(
      "Status must be ACTIVE or DISABLED",
    );
  }

  if (status === "DISABLED" && !reason) {
    throw new Error(
      "Reason is required when disabling a user",
    );
  }

  return {
    status:
      status as UpdateUserStatusInput["status"],
    reason,
  };
}