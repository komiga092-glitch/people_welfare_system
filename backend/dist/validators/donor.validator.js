import { z } from "zod";
export const createDonorSchema = z.object({
    donorType: z.enum([
        "INDIVIDUAL",
        "ORGANIZATION",
    ]),
    fullName: z
        .string()
        .trim()
        .max(150)
        .optional(),
    organizationName: z
        .string()
        .trim()
        .max(200)
        .optional(),
    contactPerson: z
        .string()
        .trim()
        .max(150)
        .optional(),
    email: z
        .email()
        .optional(),
    phone: z
        .string()
        .trim()
        .min(10)
        .max(15),
    nic: z
        .string()
        .trim()
        .max(20)
        .optional(),
    registrationNumber: z
        .string()
        .trim()
        .max(50)
        .optional(),
    address: z
        .string()
        .trim()
        .max(300)
        .optional(),
    city: z
        .string()
        .trim()
        .max(100)
        .optional(),
    district: z
        .string()
        .trim()
        .max(100)
        .optional(),
    country: z
        .string()
        .trim()
        .max(100)
        .default("Sri Lanka"),
}).superRefine((data, ctx) => {
    if (data.donorType === "INDIVIDUAL") {
        if (!data.fullName) {
            ctx.addIssue({
                code: "custom",
                path: ["fullName"],
                message: "Full name is required for an individual donor.",
            });
        }
    }
    if (data.donorType === "ORGANIZATION") {
        if (!data.organizationName) {
            ctx.addIssue({
                code: "custom",
                path: ["organizationName"],
                message: "Organization name is required.",
            });
        }
        if (!data.contactPerson) {
            ctx.addIssue({
                code: "custom",
                path: ["contactPerson"],
                message: "Contact person is required.",
            });
        }
    }
});
export const updateDonorSchema = createDonorSchema.partial();
export const updateDonorStatusSchema = z.object({
    status: z.enum([
        "ACTIVE",
        "INACTIVE",
        "DISABLED",
    ]),
    reason: z
        .string()
        .trim()
        .max(500)
        .optional(),
});
