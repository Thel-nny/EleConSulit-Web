import type { ReviewFormOutput } from "../ReviewRules";

/** Sample only: waits like a request would. Later: POST /v1/admin/readings/{id}/review through a Next.js route. */
export async function SubmitReview(
  readingId: string,
  values: ReviewFormOutput
): Promise<void> {
  void readingId;
  void values;
  await new Promise((resolve) => setTimeout(resolve, 400));
}
