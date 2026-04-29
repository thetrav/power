export type LinearCurveParams = {
  firstLight: number; // 0–47
  lastLight: number; // 0–47
  maxValue: number;
  gradientKw: number; // kWh per interval
};

export function generateLinearCurve(params: LinearCurveParams): number[] {
  const { firstLight, lastLight, maxValue, gradientKw } = params;

  const result = new Array(48).fill(0);

  // ramp up from firstLight
  let current = 0;
  for (let i = firstLight; i <= lastLight; i++) {
    result[i] = current;
    current += gradientKw;
    if (current >= maxValue) {
      current = maxValue;
    }
  }

  // ramp up backwards from lastLight (effectively a ramp down)
  current = 0;

  for (let i = lastLight; i > firstLight; i--) {
    result[i] = current;
    current += gradientKw;
    //max value means we have ramped to peak, less than max value for next means we have hit the ramp up, either way we the work is done
    if (current >= maxValue || result[i - 1] < maxValue) {
      break;
    }
  }

  return result;
}

export function interpolate(
  date: Date,
  summerCurve: number[],
  winterCurve: number[],
  startDate?: Date,
): number[] {
  if (summerCurve.length !== winterCurve.length) {
    throw new Error("Curves must be the same length");
  }

  // Calculate day of year
  // If startDate is provided, calculate days from startDate (for data that doesn't start Jan 1)
  // Otherwise use calendar day of year
  let dayOfYear: number;

  if (startDate) {
    dayOfYear = Math.floor(
      (date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
  } else {
    dayOfYear = getDayOfYear(date);
  }

  // Southern hemisphere: peak summer at Dec 21 (~day 355)
  const summerSolstice = 355;

  // Convert to radians over yearly cycle
  const angle = ((dayOfYear - summerSolstice) / 365) * 2 * Math.PI;

  // Cosine gives:
  // 1 at summer solstice
  // 0 at equinox
  // -1 at winter solstice
  const seasonalFactor = Math.cos(angle);

  // Map from [-1, 1] → [0, 1]
  const summerWeight = (seasonalFactor + 1) / 2;
  const winterWeight = 1 - summerWeight;

  return summerCurve.map((s, i) => {
    const w = winterCurve[i];
    return s * summerWeight + w * winterWeight;
  });
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;

  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
