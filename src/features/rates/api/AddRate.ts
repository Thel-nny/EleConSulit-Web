import axios from "axios";
import type { RateFormOutput } from "../RateRules";
import type { Rate } from "../Types";

/** Sends a new rate through the web server, which adds the admin's token. Throws with a message to show. */
export async function AddRate(values: RateFormOutput): Promise<Rate> {
  try {
    const response = await axios.post<Rate>("/api/admin/rates", values);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      window.location.replace("/api/auth/expired");
    }
    const message: unknown = axios.isAxiosError(error)
      ? error.response?.data?.message
      : undefined;
    throw new Error(
      typeof message === "string"
        ? message
        : "Couldn't add the rate. Please try again."
    );
  }
}
