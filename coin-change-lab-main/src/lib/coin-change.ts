// Fee-weighted coin change: pay exactly A with vouchers (value, fee) at minimum total fee.
// Mirrors the student's Python files (greedy.py, DP.py).

export type Strategy = "largest" | "ratio";

export interface Voucher {
  value: number;
  fee: number;
  /** Position in the original input list (used for stable colours). */
  index: number;
}

export interface GreedyResult {
  order: Voucher[];
  used: Voucher[];
  fee: number;
  /** Remaining amount; 0 means the greedy run succeeded. */
  left: number;
}

function toVouchers(vals: number[], fees: number[]): Voucher[] {
  return vals.map((value, index) => ({ value, fee: fees[index] ?? 0, index }));
}

export function greedy(vals: number[], fees: number[], amount: number, strategy: Strategy): GreedyResult {
  const order = toVouchers(vals, fees).sort((a, b) =>
    strategy === "largest"
      ? b.value - a.value || b.fee - a.fee
      : a.fee / a.value - b.fee / b.value,
  );
  let left = amount;
  let fee = 0;
  const used: Voucher[] = [];
  for (const v of order) {
    const k = Math.floor(left / v.value);
    for (let j = 0; j < k; j++) used.push(v);
    fee += k * v.fee;
    left -= k * v.value;
  }
  return { order, used, fee, left };
}

export interface DpResult {
  /** dp[a] = minimum fee to form amount a (Infinity when impossible). */
  dp: number[];
  /** pick[a] = index of the last voucher used for amount a (-1 when none). */
  pick: number[];
  /** Vouchers of the optimal solution, largest first; null when A cannot be formed. */
  used: Voucher[] | null;
  fee: number | null;
  /** Amounts visited while backtracking from A to 0. */
  path: number[];
}

export function dpMinFee(vals: number[], fees: number[], amount: number): DpResult {
  const vouchers = toVouchers(vals, fees);
  const dp: number[] = new Array<number>(amount + 1).fill(Infinity);
  const pick: number[] = new Array<number>(amount + 1).fill(-1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const v of vouchers) {
      if (v.value > a) continue;
      const candidate = (dp[a - v.value] ?? Infinity) + v.fee;
      if (candidate < (dp[a] ?? Infinity)) {
        dp[a] = candidate;
        pick[a] = v.index;
      }
    }
  }
  const total = dp[amount] ?? Infinity;
  if (!Number.isFinite(total)) return { dp, pick, used: null, fee: null, path: [] };
  const used: Voucher[] = [];
  const path: number[] = [];
  let a = amount;
  while (a > 0) {
    const v = vouchers[pick[a] ?? -1];
    if (!v) break;
    path.push(a);
    used.push(v);
    a -= v.value;
  }
  used.sort((x, y) => y.value - x.value);
  return { dp, pick, used, fee: total, path };
}

export interface TestCase {
  vals: number[];
  fees: number[];
  amount: number;
  note: string;
}

export const TEST_CASES: TestCase[] = [
  { vals: [1, 3, 4], fees: [1, 2, 5], amount: 6, note: "Largest-first pays more than the optimum" },
  { vals: [2, 5], fees: [2, 4], amount: 6, note: "Both greedy strategies fail" },
  { vals: [1, 5, 10], fees: [1, 4, 8], amount: 13, note: "A normal case — everyone agrees" },
];
