import axios from "axios";
import type { DeviceAction, RegisterInput } from "../DeviceRules";

export type RegisteredDevice = {
  id: string;
  serialNumber: string;
  key: string;
};

async function Send<T>(
  url: string,
  body: unknown,
  fallback: string
): Promise<T> {
  try {
    const response = await axios.post<T>(url, body);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      window.location.replace("/api/auth/expired");
    }
    const message: unknown = axios.isAxiosError(error)
      ? error.response?.data?.message
      : undefined;
    throw new Error(typeof message === "string" ? message : fallback);
  }
}

/** Registers a device through the web server. The key comes back only this once. */
export function RegisterDevice(values: RegisterInput) {
  return Send<RegisteredDevice>(
    "/api/admin/devices",
    values,
    "Couldn't register the device. Please try again."
  );
}

/** Pairs, unpairs or revokes a device through the web server. */
export function ChangeDevice(
  id: string,
  action: Exclude<DeviceAction, "rekey">,
  body: { unitId: string } | { reason: string }
) {
  return Send<{ ok: true }>(
    `/api/admin/devices/${encodeURIComponent(id)}/${action}`,
    body,
    "Couldn't save the change. Please try again."
  );
}

/** Gives the device a new key. The key comes back only this once. */
export function IssueNewKey(id: string, reason: string) {
  return Send<{ ok: true; key: string }>(
    `/api/admin/devices/${encodeURIComponent(id)}/rekey`,
    { reason },
    "Couldn't issue a new key. Please try again."
  );
}
