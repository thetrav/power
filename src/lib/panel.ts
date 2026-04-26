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
