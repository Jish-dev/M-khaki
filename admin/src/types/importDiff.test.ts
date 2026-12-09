import {
  describe,
  it,
  expect,
} from "vitest";

import {
  compareText,
} from "../utils/importDiff";

describe("Import Diff Engine", () => {
  it("detects identical text", () => {
    const result = compareText(
      "കേരളം",
      "കേരളം"
    );

    expect(result.hasChanges).toBe(false);
  });

  it("detects modified text", () => {
    const result = compareText(
      "പഴയ ഉള്ളടക്കം",
      "പുതിയ ഉള്ളടക്കം"
    );

    expect(result.hasChanges).toBe(true);
  });

  it("detects added content", () => {
    const result = compareText(
      "",
      "പുതിയ ഉള്ളടക്കം"
    );

    expect(result.added).toBeGreaterThan(0);
  });
});