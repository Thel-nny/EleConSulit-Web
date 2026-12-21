import axios from "axios";
import type { ReviewFormOutput } from "../ReviewRules";
import type { ReviewResult } from "../Types";

/** Sends a decision through the web server, which adds the admin's token. Throws with a message to show. */
export async function SubmitReview(
  readingId: string,
  values: ReviewFormOutput
): Promise<ReviewResult> {
  try {
    const response = await axios.post<ReviewResult>(
      `/api/admin/readings/${encodeURIComponent(readingId)}/review`,
      values
    );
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
        : "Couldn't save the decision. Please try again."
    );
  }
}
