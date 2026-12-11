import { createFileRoute } from "@tanstack/react-router";
import { Code2, GitBranch, ListOrdered, Sigma, Table2, Timer } from "lucide-react";
import { CodeBlock, Formula, Page, PageHeader, ProsCons, SectionCard, Stat } from "@/components/blocks";
import { dpCode } from "@/content/code";

const TITLE = "Dynamic Programming solution — Coin Change";
const DESC = "Dynamic Programming for the fee-weighted Coin Change problem: recurrence, steps, Python code, complexity, advantages and disadvantages.";

export const Route = createFileRoute("/dynamic")({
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
  component: DynamicPage,
});

function DynamicPage() {
  return (
    <Page>
      <PageHeader
        tone="dp"
        eyebrow="Method 2"
        title="Dynamic Programming"
        lead="Solve every smaller amount once, store it in a table, and build the answer for A from those results."
      />

      <SectionCard tone="dp" icon={<Table2 className="size-5" aria-hidden />} title="Definition">
        <p>
          Dynamic Programming is a general design technique for problems defined by recurrences with{" "}
          <strong className="text-foreground">overlapping subproblems</strong>. Instead of solving the same
          subproblem again and again, DP solves each smaller subproblem once and records the result in a table, from
          which the solution of the original problem is built.
        </p>
        <p>It was introduced by Richard Bellman in the 1950s for optimization problems.</p>
      </SectionCard>

      <SectionCard tone="dp" icon={<GitBranch className="size-5" aria-hidden />} title="Why Coin Change fits DP">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-secondary/50 p-4">
            <p className="font-medium text-foreground">Optimal substructure</p>
            <p className="mt-1 text-sm">
              An optimal way to pay <em>a</em> contains an optimal way to pay <em>a − v</em>, where v is the last
              voucher used.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/50 p-4">
            <p className="font-medium text-foreground">Overlapping subproblems</p>
            <p className="mt-1 text-sm">
              Many different voucher combinations reach the same intermediate amount, so the same subproblem appears
              repeatedly.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard tone="dp" icon={<Sigma className="size-5" aria-hidden />} title="Recurrence relation">
        <Formula>{`dp[0] = 0
dp[a] = min over i with val[i] <= a of ( dp[a - val[i]] + fee[i] )
dp[a] = ∞   if no voucher combination forms a`}</Formula>
        <p>
          <code className="font-mono text-dp">dp[a]</code> is the minimum fee needed to pay the amount <em>a</em>. A
          second table, <code className="font-mono text-dp">pick[a]</code>, remembers the last voucher used so the
          chosen vouchers can be recovered.
        </p>
      </SectionCard>

      <SectionCard tone="dp" icon={<ListOrdered className="size-5" aria-hidden />} title="Steps">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Characterize the structure of an optimal solution.</li>
          <li>Define the value of an optimal solution recursively (the recurrence above).</li>
          <li>Compute the values bottom-up, from amount 0 up to A, using the table dp.</li>
          <li>Construct the solution by backtracking through the table pick.</li>
        </ol>
      </SectionCard>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <Code2 className="size-6 text-dp" aria-hidden /> Code
        </h2>
        <CodeBlock tone="dp" filename="DP.py" code={dpCode} />
      </section>

      <SectionCard tone="dp" icon={<Timer className="size-5" aria-hidden />} title="Complexity">
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat tone="dp" label="Time" value="O(n × A)" />
          <Stat tone="dp" label="Space" value="O(A)" />
        </div>
        <p>
          Two nested loops — A amounts and n vouchers — give O(n × A) time. The dp and pick tables take O(A) space.
          The timing experiment confirms the linear growth with A.
        </p>
      </SectionCard>

      <ProsCons
        pros={[
          "Always optimal whenever a solution exists, for any values and fees.",
          "Always detects when no exact change is possible (dp[A] = ∞).",
          "Avoids the repeated work of plain recursion, so it is far better than brute force.",
          "The table is reusable: one run answers every amount from 0 to A.",
        ]}
        cons={[
          "Slower than Greedy: DP took about 80 ms at A = 100,000 while Greedy stayed near zero.",
          "Uses O(A) memory, which becomes heavy for very large amounts.",
          "Time depends on the size of the amount, not only on the number of voucher types.",
          "More complex to design and to implement than Greedy.",
        ]}
      />
    </Page>
  );
}
