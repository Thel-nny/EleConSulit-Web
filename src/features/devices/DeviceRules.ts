import { z } from "zod";

export const MAX_REASON = 255;

/** The checks the backend also makes, so the web routes can reuse them. */
export const RegisterSchema = z.object({
  serialNumber: z
    .string()
    .trim()
    .min(1, "Enter the device's serial number.")
    .max(60, "Use 60 characters or fewer."),
  firmwareVersion: z
    .string()
    .trim()
    .max(20, "Use 20 characters or fewer.")
    .optional()
    .transform((value) => value || undefined),
});

export const BindSchema = z.object({
  unitId: z.uuid("Pick a unit."),
});

export const ReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Enter a reason. It goes into the audit record.")
    .max(MAX_REASON, `Use ${MAX_REASON} characters or fewer.`),
});

export type RegisterInput = z.input<typeof RegisterSchema>;

/** The device actions the web route passes on to the backend. */
export const DEVICE_ACTIONS = ["bind", "unbind", "revoke", "rekey"] as const;
export type DeviceAction = (typeof DEVICE_ACTIONS)[number];
