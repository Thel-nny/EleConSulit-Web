/** Shapes for maintenance records. Draft: the backend has no maintenance_records table yet. */

export type MaintenanceAction =
  | "REPOSITIONED"
  | "CLEANED_LENS"
  | "REPLACED_POWER"
  | "REPLACED_DEVICE"
  | "UPDATED_FIRMWARE"
  | "RE_PAIRED"
  | "INSPECTED"
  | "OTHER";

export const ACTION_LABELS: Record<MaintenanceAction, string> = {
  REPOSITIONED: "Repositioned camera",
  CLEANED_LENS: "Cleaned lens",
  REPLACED_POWER: "Replaced power supply",
  REPLACED_DEVICE: "Replaced device",
  UPDATED_FIRMWARE: "Updated firmware",
  RE_PAIRED: "Re-paired with room",
  INSPECTED: "Inspection only",
  OTHER: "Other",
};

export type MaintenanceRecord = {
  id: string;
  deviceSerial: string;
  /** "Property · Room", or null if the device isn't paired. */
  location: string | null;
  action: MaintenanceAction;
  notes: string;
  /** When the work was done, ISO 8601. */
  doneAt: string;
  recordedBy: string;
  /** The alert this work closed, if any. */
  resolvedAlert: string | null;
};
