import { beforeEach, expect, test, vi } from "vitest";
import { DELETE, POST } from "@/app/api/auth/route";
import { ApiError, BackendRequest } from "@/lib/api-client";

const cookieStore = { set: vi.fn(), delete: vi.fn() };

vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));
vi.mock("@/lib/api-client", async (original) => ({
  ...(await original<typeof import("@/lib/api-client")>()),
  BackendRequest: vi.fn(),
}));

const backend = vi.mocked(BackendRequest);

function Login(body: unknown = { email: "a@b.com", password: "secret" }) {
  return POST(
    new Request("http://localhost/api/auth", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("stores an admin's token in an httpOnly cookie and not in the response", async () => {
  backend.mockResolvedValueOnce({ access_token: "token" });
  backend.mockResolvedValueOnce({ role: "ADMIN" });
  const response = await Login();
  expect(response.status).toBe(204);
  expect(await response.text()).toBe("");
  expect(cookieStore.set).toHaveBeenCalledWith(
    expect.any(String),
    "token",
    expect.objectContaining({ httpOnly: true })
  );
});

test.each(["TENANT", "LANDLORD"])("refuses a %s account", async (role) => {
  backend.mockResolvedValueOnce({ access_token: "token" });
  backend.mockResolvedValueOnce({ role });
  expect((await Login()).status).toBe(403);
  expect(cookieStore.set).not.toHaveBeenCalled();
});

test.each([
  [401, 401],
  [429, 429],
  [0, 502],
  [500, 502],
])("backend status %i becomes %i", async (backendStatus, expected) => {
  backend.mockRejectedValueOnce(new ApiError(backendStatus, "message"));
  expect((await Login()).status).toBe(expected);
  expect(cookieStore.set).not.toHaveBeenCalled();
});

test("rejects an invalid body without calling the backend", async () => {
  expect((await Login({ email: "nope" })).status).toBe(400);
  expect(backend).not.toHaveBeenCalled();
});

test("sign out removes the session cookie", async () => {
  expect((await DELETE()).status).toBe(204);
  expect(cookieStore.delete).toHaveBeenCalledWith("eleconsulit_admin");
});
