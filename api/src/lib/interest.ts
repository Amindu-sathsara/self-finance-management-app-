export type Method = 'flat' | 'reducing' | 'compound';

export function calculate(method: Method, principal: number, ratePct: number, months: number) {
  const i = ratePct / 100 / 12;
  let total: number;
  if (method === 'flat') total = principal * (1 + i * months);
  else if (method === 'compound') total = principal * (1 + i) ** months;
  else total = i === 0 ? principal : (principal * i / (1 - (1 + i) ** -months)) * months;

  const round = (x: number) => Math.round(x * 100) / 100;
  return {
    total: round(total),
    interest: round(total - principal),
    instalment: method === 'compound' ? null : round(total / months),
  };
}