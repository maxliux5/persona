// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearTemporaryViewToken, getTemporaryViewToken, getToken, isTemporaryViewSession, isViewLinkToken, setPairedToken, setTemporaryViewToken, setToken } from "./api";
import { storeCredentials } from "./compatibility";

describe("temporary read-only view tokens", () => {
  beforeEach(() => {
    clearTemporaryViewToken();
    storeCredentials("");
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    clearTemporaryViewToken();
    storeCredentials("");
    sessionStorage.clear();
    localStorage.clear();
  });

  it("stores jv_ tokens only in sessionStorage and never writes localStorage", () => {
    setTemporaryViewToken("jv_ephemeral_abc");
    expect(isViewLinkToken("jv_ephemeral_abc")).toBe(true);
    expect(getTemporaryViewToken()).toBe("jv_ephemeral_abc");
    expect(getToken()).toBe("jv_ephemeral_abc");
    expect(isTemporaryViewSession()).toBe(true);
    expect(localStorage.getItem("persona.token")).toBeNull();
    expect(sessionStorage.getItem("persona.viewToken")).toBe("jv_ephemeral_abc");
  });

  it("never lets a temporary view token override a persistent login", () => {
    setPairedToken("jd_persistent_1", "dev_1");
    setTemporaryViewToken("jv_ephemeral_abc");
    expect(getToken()).toBe("jd_persistent_1");
    expect(isTemporaryViewSession()).toBe(false);
  });

  it("clears the temporary view token on sign-in or sign-out", () => {
    setTemporaryViewToken("jv_ephemeral_abc");
    setPairedToken("jd_persistent_2", "dev_2");
    expect(getTemporaryViewToken()).toBe("");
    expect(isTemporaryViewSession()).toBe(false);

    storeCredentials("");
    setTemporaryViewToken("jv_ephemeral_xyz");
    expect(isTemporaryViewSession()).toBe(true);
    setToken("");
    expect(getToken()).toBe("");
    expect(getTemporaryViewToken()).toBe("");
    expect(isTemporaryViewSession()).toBe(false);
  });
});
