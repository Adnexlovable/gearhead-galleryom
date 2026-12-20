import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INDEXNOW_KEY, INDEXNOW_KEY_PATH } from "./indexnow";

describe("IndexNow key", () => {
  it("matches the public key file", () => {
    expect(INDEXNOW_KEY_PATH).toBe(`/${INDEXNOW_KEY}.txt`);
    expect(readFileSync(`public${INDEXNOW_KEY_PATH}`, "utf8").trim()).toBe(INDEXNOW_KEY);
  });
});
