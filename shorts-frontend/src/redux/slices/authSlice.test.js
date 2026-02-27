import { describe, it, expect } from "vitest";
import reducer, { logout, loadUser, loginUser } from "./authSlice";

describe("authSlice", () => {
  const baseState = {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  };

  it("handles auth transitions for pending and fulfilled login", () => {
    const pending = reducer(baseState, loginUser.pending("", { email: "x@y.com", password: "12345678" }));
    expect(pending.loading).toBe(true);
    expect(pending.error).toBeNull();

    const fulfilled = reducer(
      pending,
      loginUser.fulfilled({ id: "u1", email: "x@y.com", username: "x" }, "")
    );
    expect(fulfilled.loading).toBe(false);
    expect(fulfilled.isAuthenticated).toBe(true);
    expect(fulfilled.user?.id).toBe("u1");
  });

  it("handles loadUser rejection and logout", () => {
    const rejected = reducer(baseState, loadUser.rejected(null, "", null, "Session expired"));
    expect(rejected.loading).toBe(false);
    expect(rejected.isAuthenticated).toBe(false);

    const loggedOut = reducer(
      { ...rejected, isAuthenticated: true, user: { id: "u1" } },
      logout()
    );
    expect(loggedOut.isAuthenticated).toBe(false);
    expect(loggedOut.user).toBeNull();
  });
});

