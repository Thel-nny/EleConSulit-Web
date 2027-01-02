import { beforeEach, expect, test, vi } from "vitest";
import { DELETE, POST } from "@/app/api/auth/route";
import { POST as Verify } from "@/app/api/auth/verify/route";
import { ApiError, BackendRequest } from "@/lib/api-client";

const cookieStore = { set: vi.fn(), delete: vi.fn(), get: vi.fn() };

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

function SendCode(body: unknown = { code: "123456" }) {
  return Verify(
    new Request("http://localhost/api/auth/verify", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );
}

test("a correct password emails the code but opens no session", async () => {
  backend.mockResolvedValueOnce({ access_token: "token" });
  backend.mockResolvedValueOnce({ role: "ADMIN", email: "admin@b.com" });
  backend.mockResolvedValueOnce(undefined);
  const response = await Login();
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({
    email: "a•••@b.com",
    alreadySent: false,
  });
  expect(backend).toHaveBeenLastCalledWith("/v1/auth/admin/send-code", {
    method: "POST",
    token: "token",
  });
  expect(cookieStore.set).toHaveBeenCalledTimes(1);
  expect(cookieStore.set).toHaveBeenCalledWith(
    "eleconsulit_admin_pending",
    "token",
    expect.objectContaining({ httpOnly: true })
  );
});

test("a code sent under a minute ago is still used", async () => {
  backend.mockResolvedValueOnce({ access_token: "token" });
  backend.mockResolvedValueOnce({ role: "ADMIN", email: "admin@b.com" });
  backend.mockRejectedValueOnce(new ApiError(429, "Please wait"));
  const response = await Login();
  expect(response.status).toBe(202);
  expect((await response.json()).alreadySent).toBe(true);
  expect(cookieStore.set).toHaveBeenCalledWith(
    "eleconsulit_admin_pending",
    "token",
    expect.objectContaining({ httpOnly: true })
  );
});

test("the right code starts the session and drops the pending token", async () => {
  cookieStore.get.mockReturnValue({ value: "pending" });
  backend.mockResolvedValueOnce({ access_token: "verified" });
  const response = await SendCode();
  expect(response.status).toBe(204);
  expect(await response.text()).toBe("");
  expect(cookieStore.delete).toHaveBeenCalledWith("eleconsulit_admin_pending");
  expect(cookieStore.set).toHaveBeenCalledWith(
    "eleconsulit_admin",
    "verified",
    expect.objectContaining({ httpOnly: true })
  );
});

test("a wrong code shows the backend's message and opens nothing", async () => {
  cookieStore.get.mockReturnValue({ value: "pending" });
  backend.mockRejectedValueOnce(new ApiError(400, "That code is not right."));
  const response = await SendCode();
  expect(response.status).toBe(400);
  expect((await response.json()).message).toBe("That code is not right.");
  expect(cookieStore.set).not.toHaveBeenCalled();
});

test("a code without a pending sign-in asks for the password again", async () => {
  cookieStore.get.mockReturnValue(undefined);
  expect((await SendCode()).status).toBe(401);
  expect(backend).not.toHaveBeenCalled();
});

test("a malformed code never reaches the backend", async () => {
  expect((await SendCode({ code: "12ab" })).status).toBe(400);
  expect(backend).not.toHaveBeenCalled();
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

test("sign out removes the session cookies", async () => {
  expect((await DELETE()).status).toBe(204);
  expect(cookieStore.delete).toHaveBeenCalledWith("eleconsulit_admin");
  expect(cookieStore.delete).toHaveBeenCalledWith("eleconsulit_admin_pending");
});
