import { createFileRoute } from "@tanstack/react-router";
import { Code2, ListOrdered, Puzzle, Timer, Zap } from "lucide-react";
import { CodeBlock, DataTable, Page, PageHeader, ProsCons, SectionCard, Stat } from "@/components/blocks";
import { greedyCode } from "@/content/code";

const TITLE = "Greedy solution — Coin Change";
const DESC = "The Greedy technique for the fee-weighted Coin Change problem: idea, components, Python code, complexity, advantages and disadvantages.";

export const Route = createFileRoute("/greedy")({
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
  component: GreedyPage,
});

function GreedyPage() {
  return (
    <Page>
      <PageHeader
        tone="greedy"
        eyebrow="Method 1"
        title="Greedy technique"
        lead="Pick the best-looking voucher right now, take as many as fit, and never look back."
      />

      <SectionCard tone="greedy" icon={<Zap className="size-5" aria-hidden />} title="Definition">
        <p>
          Greedy is a technique for solving optimization problems by making the best choice available at the current
          step, based only on the information available now. Each decision is{" "}
          <strong className="text-foreground">irrevocable</strong>: once made, it is never changed in later steps.
        </p>
        <p>
          Greedy finds a feasible solution when one is reachable this way, but it{" "}
          <strong className="text-foreground">may or may not find the optimal one</strong>.
        </p>
      </SectionCard>

      <SectionCard tone="greedy" icon={<Puzzle className="size-5" aria-hidden />} title="Greedy components in our problem">
        <DataTable
          head={["Component", "In Coin Change"]}
          rows={[
            ["Candidate set", "The voucher types."],
            ["Selection function", "Sort the vouchers: largest value first, or lowest fee per unit value (fee / val)."],
            ["Feasibility function", "A voucher is taken only if it does not exceed the remaining amount (left // v)."],
            ["Objective function", "The total fee."],
            ["Solution function", "The remaining amount equals 0."],
          ]}
        />
      </SectionCard>

      <SectionCard tone="greedy" icon={<ListOrdered className="size-5" aria-hidden />} title="How it works">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Sort the vouchers by the selection rule.</li>
          <li>For each voucher in order, take as many copies as fit in the remaining amount.</li>
          <li>Subtract them from the remaining amount and add their fees to the total.</li>
          <li>If the remaining amount reaches 0 the run succeeds; otherwise it fails.</li>
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-secondary/50 p-4">
            <p className="font-medium text-foreground">Strategy 1 · Largest-first</p>
            <p className="mt-1 text-sm">Always try the voucher with the biggest value first.</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/50 p-4">
            <p className="font-medium text-foreground">Strategy 2 · Ratio</p>
            <p className="mt-1 text-sm">Try the voucher with the lowest fee per unit of value (fee / val) first.</p>
          </div>
        </div>
      </SectionCard>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <Code2 className="size-6 text-greedy" aria-hidden /> Code
        </h2>
        <CodeBlock tone="greedy" filename="greedy.py" code={greedyCode} />
      </section>

      <SectionCard tone="greedy" icon={<Timer className="size-5" aria-hidden />} title="Complexity">
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat tone="greedy" label="Time" value="O(n log n)" />
          <Stat tone="greedy" label="Extra space" value="O(n)" />
        </div>
        <p>
          Sorting costs O(n log n) and the loop over the vouchers costs O(n). The running time does not depend on the
          amount A, apart from listing the chosen vouchers.
        </p>
      </SectionCard>

      <ProsCons
        pros={[
          "Very simple to design and to code.",
          "Extremely fast: it stayed in the microsecond range even for A = 500,000.",
          "Uses very little memory.",
          "Gives the optimal answer for some coin systems, e.g. [1, 5, 10] with A = 13 gives fee 11, the same as DP.",
        ]}
        cons={[
          "A local best choice is not always the global best: for [1, 3, 4], fees [1, 2, 5], A = 6, Largest-first pays 7 while the optimum is 4.",
          "It can fail completely even when a solution exists: for [2, 5], A = 6, both strategies take 5 and are stuck with 1, while 2 + 2 + 2 works.",
          "Decisions are irrevocable, so there is no backtracking to fix a bad choice.",
          "Correctness depends on the strategy and on the input, and each strategy needs its own proof.",
        ]}
      />
    </Page>
  );
}
