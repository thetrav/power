export type LinearCurveParams = {
  firstLight: number; // 0–47
  lastLight: number; // 0–47
  maxValue: number;
  gradient: number; // kWh per interval
};

export function generateLinearCurve(params: LinearCurveParams): number[] {
  const { firstLight, lastLight, maxValue, gradient } = params;

  const result = new Array(48).fill(0);
  const span = lastLight - firstLight;

  if (gradient === 0) {
    for (let i = firstLight; i <= lastLight; i++) {
      const t = (i - firstLight) / span;
      result[i] = t * maxValue;
    }
  } else {
    let current = 0;
    //increasing gradient
    for (let i = firstLight; i <= lastLight; i++) {
      result[i] = current;
      current += gradient;
      if (current > maxValue) {
        current = maxValue;
      }
    }
    //decreasing gradient
    for (let i = lastLight; i >= firstLight; i--) {
      result[i] = current;
      current += gradient;
      if (current >= maxValue) {
        break;
      }
    }
  }

  return result;
}
