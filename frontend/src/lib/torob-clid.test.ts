import { describe, expect, it } from "vitest";

import { parseTorobClid, torobClidCookieOptions, TOROB_CLID_MAX_AGE_SECONDS } from "./torob-clid";

describe("parseTorobClid", () => {
  it("accepts ids with letters, digits, dash and underscore", () => {
    expect(parseTorobClid("a1b2c3d4-e5f6_7890")).toBe("a1b2c3d4-e5f6_7890");
  });

  it("rejects empty, missing, too long and unsafe values", () => {
    expect(parseTorobClid(null)).toBeNull();
    expect(parseTorobClid(undefined)).toBeNull();
    expect(parseTorobClid("")).toBeNull();
    expect(parseTorobClid("a".repeat(65))).toBeNull();
    expect(parseTorobClid("a".repeat(64))).not.toBeNull();
    expect(parseTorobClid("a b")).toBeNull();
    expect(parseTorobClid("x;y=1")).toBeNull();
    expect(parseTorobClid("<script>")).toBeNull();
  });
});

describe("torobClidCookieOptions", () => {
  it("is httpOnly, lax and lives seven days", () => {
    const options = torobClidCookieOptions(true);
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", secure: true, maxAge: TOROB_CLID_MAX_AGE_SECONDS });
    expect(TOROB_CLID_MAX_AGE_SECONDS).toBe(604800);
    expect(torobClidCookieOptions(false).secure).toBe(false);
  });
});
