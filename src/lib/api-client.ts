import axios, { type AxiosRequestConfig } from "axios";

/** A failed backend request; status 0 means the backend couldn't be reached. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Calls the FastAPI backend. Server-side only, so the token never reaches the browser. */
export async function BackendRequest<T>(
  path: string,
  { token, ...config }: AxiosRequestConfig & { token?: string } = {}
): Promise<T> {
  const baseURL = process.env.BACKEND_API_URL;
  if (!baseURL)
    throw new Error("BACKEND_API_URL is not set. See .env.example.");

  try {
    const response = await axios.request<T>({
      timeout: 15_000,
      ...config,
      baseURL,
      url: path,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;
    const detail: unknown = error.response?.data?.detail;
    throw new ApiError(
      error.response?.status ?? 0,
      typeof detail === "string" ? detail : "The request failed."
    );
  }
}
