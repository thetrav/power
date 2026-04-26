import { describe, it, expect } from "vitest";
import { generateLinearCurve } from "./panel";

describe("generateLinearCurve", () => {
  it("should generate curve with firstLight=10, lastLight=40, maxValue=10, gradientKw=1", () => {
    const result = generateLinearCurve({
      firstLight: 10,
      lastLight: 40,
      maxValue: 10,
      gradientKw: 1,
    });

    const expected = [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // 0-9
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, // 10-19 (ramping up)
      10, 10, 10, 10, 10, 10, 10, 10, 10, 10, // 20-29 (peak)
      10, 9, 8, 7, 6, 5, 4, 3, 2, 1, // 30-39(peak then ramp down)
      0, 0, 0, 0, 0, 0, 0, 0, // 40-47
    ];

    expect(result.join(", ")).toEqual(expected.join(", "));
  });
});