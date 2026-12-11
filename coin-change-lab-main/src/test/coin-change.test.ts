import { describe, expect, it } from "vitest";
import { dpMinFee, greedy } from "@/lib/coin-change";

const values = (r: { used: { value: number }[] | null }) => r.used?.map((v) => v.value);

describe("fee-weighted coin change", () => {
  it("test 1: largest-first pays 7, ratio and DP pay the optimal 4", () => {
    const largest = greedy([1, 3, 4], [1, 2, 5], 6, "largest");
    expect(largest.left).toBe(0);
    expect(largest.fee).toBe(7);
    expect(values(largest)).toEqual([4, 1, 1]);
    expect(greedy([1, 3, 4], [1, 2, 5], 6, "ratio").fee).toBe(4);
    const dp = dpMinFee([1, 3, 4], [1, 2, 5], 6);
    expect(dp.fee).toBe(4);
    expect(values(dp)).toEqual([3, 3]);
  });

  it("test 2: both greedy strategies fail with 1 left, DP finds 2+2+2 for fee 6", () => {
    expect(greedy([2, 5], [2, 4], 6, "largest").left).toBe(1);
    expect(greedy([2, 5], [2, 4], 6, "ratio").left).toBe(1);
    const dp = dpMinFee([2, 5], [2, 4], 6);
    expect(dp.fee).toBe(6);
    expect(values(dp)).toEqual([2, 2, 2]);
  });

  it("test 3: all three methods pay 11", () => {
    expect(greedy([1, 5, 10], [1, 4, 8], 13, "largest").fee).toBe(11);
    expect(greedy([1, 5, 10], [1, 4, 8], 13, "ratio").fee).toBe(11);
    expect(dpMinFee([1, 5, 10], [1, 4, 8], 13).fee).toBe(11);
  });

  it("DP reports no exact change when the amount cannot be formed", () => {
    const dp = dpMinFee([2, 4], [1, 1], 7);
    expect(dp.fee).toBeNull();
    expect(dp.used).toBeNull();
  });
});
