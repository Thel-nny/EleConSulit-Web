import { expect, test, vi } from "vitest";
import { redirect } from "next/navigation";
import Page from "@/app/page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

test("redirects the root page to login", () => {
  Page();
  expect(redirect).toHaveBeenCalledWith("/login");
});
