import { AdminRequest } from "@/lib/AdminSession";

export type Unit = {
  id: string;
  name: string;
  propertyName: string;
  hasSubmeter: boolean;
  /** The device already paired with it, if any. */
  deviceSerial: string | null;
};

type ApiUnit = {
  unit_id: string;
  unit_name: string;
  property_id: string;
  property_name: string;
  has_submeter: boolean;
  device_id: string | null;
  device_serial: string | null;
};

/** Every unit, for choosing where to pair a device. */
export async function GetUnits(): Promise<Unit[]> {
  const rows = await AdminRequest<ApiUnit[]>("/v1/admin/units");
  return rows.map((u) => ({
    id: u.unit_id,
    name: u.unit_name,
    propertyName: u.property_name,
    hasSubmeter: u.has_submeter,
    deviceSerial: u.device_serial,
  }));
}
