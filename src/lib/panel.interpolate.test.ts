import { describe, it, expect } from "vitest";
import { interpolate, generateLinearCurve } from "./panel";

describe("interpolate", () => {
  const summerCurve = generateLinearCurve({
    firstLight: 10,
    lastLight: 40,
    maxValue: 20,
    gradientKw: 2,
  });
  const winterCurve = generateLinearCurve({
    firstLight: 10,
    lastLight: 40,
    maxValue: 10,
    gradientKw: 1,
  });

  it("should return summer curve on summer solstice (Dec 21)", () => {
    const date = new Date("2024-12-21");
    const result = interpolate(date, summerCurve, winterCurve);
    const expected = summerCurve.join(",");
    expect(result.map((i) => Math.round(i)).join(",")).toEqual(expected);
  });

  it("should return winter curve on winter solstice (Jun 21)", () => {
    const date = new Date("2024-06-21");
    const result = interpolate(date, summerCurve, winterCurve);
    const expected = winterCurve.join(",");
    expect(result.map((i) => Math.round(i)).join(",")).toEqual(expected);
  });

  it("should return halfway curve on equinox (Mar 21)", () => {
    const date = new Date("2024-03-21");
    const result = interpolate(date, summerCurve, winterCurve);
    const expected = summerCurve.map((s, i) => (s + winterCurve[i]) / 2);
    result.forEach((val, i) => {
      expect(val).toBeCloseTo(expected[i], 1);
    });
  });
});
