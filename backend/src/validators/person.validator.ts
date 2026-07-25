import { z } from "zod";

/**
 * Converts an empty string into undefined.
 *
 * Example:
 * "" becomes undefined
 * "Colombo" remains "Colombo"
 */
const emptyStringToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
};

/**
 * Validates an optional email address.
 */
const optionalEmailSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(255, "Email address must not exceed 255 characters.")
    .optional(),
);

/**
 * Validates an optional Sri Lankan phone number.
 *
 * Accepted examples:
 * 0771234567
 * +94771234567
 */
const optionalPhoneSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .regex(
      /^(?:\+94|0)7\d{8}$/,
      "Phone number must be a valid Sri Lankan mobile number.",
    )
    .optional(),
);

/**
 * Validates an optional Sri Lankan NIC number.
 *
 * Accepted examples:
 * 991234567V
 * 991234567X
 * 199912345678
 */
const optionalNicSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^(?:\d{9}[VX]|\d{12})$/,
      "NIC must contain either 9 digits followed by V or X, or 12 digits.",
    )
    .optional(),
);

/**
 * Validates an optional date of birth.
 *
 * Expected format:
 * YYYY-MM-DD
 */
const optionalDateOfBirthSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date of birth must use the YYYY-MM-DD format.",
    )
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Please provide a valid date of birth.",
    })
    .refine(
      (value) => {
        const dateOfBirth = new Date(`${value}T00:00:00.000Z`);
        const today = new Date();

        return dateOfBirth <= today;
      },
      {
        message: "Date of birth cannot be in the future.",
      },
    )
    .optional(),
);

/**
 * Validates an optional monthly income.
 *
 * The value may be provided as a number or numeric string.
 */
const optionalMonthlyIncomeSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    if (typeof value === "string") {
      return Number(value);
    }

    return value;
  },
  z
    .number({
      message: "Monthly income must be a valid number.",
    })
    .nonnegative("Monthly income cannot be negative.")
    .max(9999999999.99, "Monthly income is too large.")
    .optional(),
);

/**
 * Validates gender values.
 */
const optionalGenderSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .enum(["MALE", "FEMALE", "OTHER"], {
      message: "Gender must be MALE, FEMALE, or OTHER.",
    })
    .optional(),
);

/**
 * Schema used when creating a new person.
 */
export const createPersonSchema = z.object({
  fullName: z
    .string({
      message: "Full name is required.",
    })
    .trim()
    .min(2, "Full name must contain at least 2 characters.")
    .max(150, "Full name must not exceed 150 characters."),

  email: optionalEmailSchema,

  phone: optionalPhoneSchema,

  nic: optionalNicSchema,

  gender: optionalGenderSchema,

  dateOfBirth: optionalDateOfBirthSchema,

  address: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(500, "Address must not exceed 500 characters.")
      .optional(),
  ),

  city: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(100, "City must not exceed 100 characters.")
      .optional(),
  ),

  district: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(100, "District must not exceed 100 characters.")
      .optional(),
  ),

  country: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(100, "Country must not exceed 100 characters.")
      .optional(),
  ),

  occupation: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(150, "Occupation must not exceed 150 characters.")
      .optional(),
  ),

  monthlyIncome: optionalMonthlyIncomeSchema,
});

/**
 * Schema used when updating an existing person.
 *
 * All fields are optional because the user may update
 * only one or two fields.
 */
export const updatePersonSchema = createPersonSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update the person.",
  });

/**
 * Schema used when changing a person's status.
 */
export const updatePersonStatusSchema = z
  .object({
    status: z.enum(["ACTIVE", "INACTIVE", "DISABLED"], {
      message: "Status must be ACTIVE, INACTIVE, or DISABLED.",
    }),

    reason: z.preprocess(
      emptyStringToUndefined,
      z
        .string()
        .trim()
        .min(3, "Reason must contain at least 3 characters.")
        .max(500, "Reason must not exceed 500 characters.")
        .optional(),
    ),
  })
  .superRefine((data, context) => {
    if (data.status === "DISABLED" && !data.reason) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "A reason is required when disabling a person.",
      });
    }
  });

/**
 * Schema used for the person ID from URL parameters.
 */
export const personIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Person ID must be a valid positive integer.")
    .transform(Number)
    .refine((value) => value > 0, {
      message: "Person ID must be greater than zero.",
    }),
});

/**
 * TypeScript types generated from the validation schemas.
 */
export type CreatePersonInput = z.infer<typeof createPersonSchema>;
export type UpdatePersonInput = z.infer<typeof updatePersonSchema>;
export type UpdatePersonStatusInput = z.infer<
  typeof updatePersonStatusSchema
>;