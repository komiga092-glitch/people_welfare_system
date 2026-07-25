import { z } from "zod";

export const createAidRequestSchema = z.object({
  personId: z
    .number({
      message: "Person ID is required.",
    })
    .int()
    .positive(),

  aidType: z.enum([
    "FINANCIAL",
    "MEDICAL",
    "EDUCATION",
    "FOOD",
    "HOUSING",
    "EMERGENCY",
    "OTHER",
  ]),

  title: z
    .string()
    .trim()
    .min(5)
    .max(150),

  description: z
    .string()
    .trim()
    .min(10)
    .max(2000),

  requestedAmount: z
    .number()
    .positive()
    .optional(),
});

export const updateAidRequestSchema =
  createAidRequestSchema.partial();

export const updateAidRequestStatusSchema =
  z.object({
    status: z.enum([
      "UNDER_REVIEW",
      "APPROVED",
      "REJECTED",
      "CANCELLED",
      "COMPLETED",
    ]),

    approvedAmount: z
      .number()
      .positive()
      .optional(),

    reviewComment: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    cancelReason: z
      .string()
      .trim()
      .max(1000)
      .optional(),
  });

export type CreateAidRequestInput =
  z.infer<typeof createAidRequestSchema>;

export type UpdateAidRequestInput =
  z.infer<typeof updateAidRequestSchema>;

export type UpdateAidRequestStatusInput =
  z.infer<
    typeof updateAidRequestStatusSchema
  >;