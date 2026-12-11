import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical, Scale, Table2, Timer, Trophy, Zap } from "lucide-react";
import { DataTable, Page, PageHeader, SectionCard } from "@/components/blocks";
import { dpMinFee, greedy, TEST_CASES, type GreedyResult } from "@/lib/coin-change";
import timeCompare from "@/assets/time_compare.png.asset.json";

const TITLE = "Greedy vs Dynamic Programming — Comparison";
const DESC = "Side by side comparison of Greedy and Dynamic Programming on the fee-weighted Coin Change problem: results, time, space and conclusion.";

export const Route = createFileRoute("/comparison")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparisonPage,
});

function Badge({ kind, children }: { kind: "ok" | "warn" | "bad"; children: string }) {
  const cls =
    kind === "ok"
      ? "border-success/30 bg-success/12 text-success"
      : kind === "warn"
        ? "border-greedy/30 bg-greedy/12 text-greedy"
        : "border-destructive/30 bg-destructive/12 text-destructive";
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

function greedyCell(r: GreedyResult, optimal: number | null) {
  if (r.left > 0) return <Badge kind="bad">FAILED</Badge>;
  return r.fee === optimal ? (
    <Badge kind="ok">{`fee ${r.fee}`}</Badge>
  ) : (
    <Badge kind="warn">{`fee ${r.fee} (not optimal)`}</Badge>
  );
}

function ComparisonPage() {
  const rows = TEST_CASES.map((t) => {
    const dp = dpMinFee(t.vals, t.fees, t.amount);
    return [
      <span key="t" className="font-mono text-sm">
        [{t.vals.join(", ")}], [{t.fees.join(", ")}], A = {t.amount}
      </span>,
      greedyCell(greedy(t.vals, t.fees, t.amount, "largest"), dp.fee),
      greedyCell(greedy(t.vals, t.fees, t.amount, "ratio"), dp.fee),
      dp.used ? (
        <Badge kind="ok">{`fee ${dp.fee} (${dp.used.map((v) => v.value).join(" + ")})`}</Badge>
      ) : (
        <Badge kind="bad">no exact change</Badge>
      ),
    ];
  });

  return (
    <Page>
      <PageHeader
        eyebrow="Head to head"
        title="Greedy vs Dynamic Programming"
        lead="Same problem, same tests. Greedy is faster and simpler; Dynamic Programming is always correct."
      />

      <SectionCard icon={<Scale className="size-5" aria-hidden />} title="Comparison table">
        <DataTable
          head={[
            "Criterion",
            <span key="g" className="text-greedy">Greedy</span>,
            <span key="d" className="text-dp">Dynamic Programming</span>,
          ]}
          rows={[
            ["Idea", "Best local choice at each step", "Solve every subproblem once and store it in a table"],
            ["Decisions", "Irrevocable", "Considers all options through the table"],
            ["Optimal result", "Not guaranteed", "Guaranteed"],
            ["Handles “no solution”", "May fail even if a solution exists", "Always correct"],
            ["Time", <code key="a" className="font-mono">O(n log n)</code>, <code key="b" className="font-mono">O(n × A)</code>],
            ["Extra space", <code key="a" className="font-mono">O(n)</code>, <code key="b" className="font-mono">O(A)</code>],
            ["Speed in practice", "Microseconds", "Milliseconds, grows with A"],
            ["Implementation", "Simple", "Moderate"],
            ["Best used when", "Speed matters and the coin system is known to suit greedy", "Correctness matters or the system is arbitrary"],
          ]}
        />
      </SectionCard>

      <SectionCard icon={<FlaskConical className="size-5" aria-hidden />} title="Test results">
        <DataTable head={["Test (vals, fees, A)", "Greedy · Largest", "Greedy · Ratio", "DP"]} rows={rows} />
        <p className="text-sm">
          Greedy is optimal in only some cases, and in the second test both strategies fail although 2 + 2 + 2 is a
          valid answer. DP finds the minimum fee every time.
        </p>
      </SectionCard>

      <SectionCard icon={<Timer className="size-5" aria-hidden />} title="Running time">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <img
            src={timeCompare.url}
            alt="Line chart of running time against amount A: Greedy stays near 0 ms while DP grows linearly to about 80 ms at A = 100,000"
            width={960}
            height={720}
            loading="lazy"
            className="h-auto w-full rounded-xl border border-border"
          />
          <div className="space-y-3">
            <p>
              Measured with vouchers [1, 5, 10, 25, 50, 100] for amounts from 1,000 to 100,000 (output of{" "}
              <code className="font-mono text-primary">plot_compare.py</code>).
            </p>
            <ul className="space-y-2">
              <li>
                <span className="font-medium text-greedy">Greedy</span> stays near zero — its time does not depend on
                A.
              </li>
              <li>
                <span className="font-medium text-dp">DP</span> grows linearly with A, reaching about 80 ms at A =
                100,000, as O(n × A) predicts.
              </li>
            </ul>
          </div>
        </div>
      </SectionCard>

      <div className="grid gap-6 md:grid-cols-2">
        <SectionCard tone="greedy" icon={<Zap className="size-5" aria-hidden />} title="Choose Greedy when">
          <ul className="list-disc space-y-2 pl-5">
            <li>Speed and low memory matter most.</li>
            <li>The coin system is known to suit a greedy rule.</li>
            <li>A good, not necessarily optimal, answer is acceptable.</li>
          </ul>
        </SectionCard>
        <SectionCard tone="dp" icon={<Table2 className="size-5" aria-hidden />} title="Choose DP when">
          <ul className="list-disc space-y-2 pl-5">
            <li>The answer must be optimal.</li>
            <li>Values and fees are arbitrary.</li>
            <li>You need to know for sure whether exact change exists.</li>
          </ul>
        </SectionCard>
      </div>

      <section className="surface border-primary/40 p-6 shadow-glow sm:p-8">
        <h2 className="mb-3 flex items-center gap-2 text-2xl font-semibold">
          <Trophy className="size-6 text-primary" aria-hidden /> Conclusion
        </h2>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Greedy trades correctness for speed and simplicity, while Dynamic Programming trades time and memory for a
          guaranteed optimal answer. For this problem, where fees are arbitrary,{" "}
          <strong className="text-foreground">Dynamic Programming is the safe choice</strong>.
        </p>
      </section>
    </Page>
  );
}
