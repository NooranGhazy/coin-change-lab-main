import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Coins, GraduationCap, Scale, Table2, User, Zap } from "lucide-react";
import { Formula, Page, Pill, SectionCard, Stat } from "@/components/blocks";

const TITLE = "Coin Change — Greedy vs Dynamic Programming";
const DESC =
  "Theory of the fee-weighted Coin Change problem and the two techniques used to solve it: Greedy and Dynamic Programming.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const EXPLORE = [
  { to: "/greedy", title: "Greedy", text: "Idea, components, code and trade-offs.", icon: Zap, tone: "text-greedy" },
  { to: "/dynamic", title: "Dynamic Programming", text: "Recurrence, table, code and trade-offs.", icon: Table2, tone: "text-dp" },
  { to: "/visualization", title: "Visualization", text: "Run both algorithms step by step.", icon: BarChart3, tone: "text-primary" },
  { to: "/comparison", title: "Comparison", text: "Side by side results and conclusion.", icon: Scale, tone: "text-primary" },
] as const;

function Index() {
  return (
    <Page>
      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Pill>Algorithms course project</Pill>
          <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
            Fee-Weighted Coin Change
            <span className="mt-2 block text-gradient-brand">Greedy vs Dynamic Programming</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            One problem, two design techniques. This site explains the problem, solves it with a Greedy algorithm and
            with Dynamic Programming, visualizes both, and compares their results, speed and memory.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/visualization"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              Open the visualization <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              to="/comparison"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-medium transition-colors hover:bg-secondary"
            >
              See the comparison
            </Link>
          </div>
        </div>

        <aside className="surface p-6 shadow-glow sm:p-8" aria-label="Project details">
          <div className="flex items-center gap-5">
            <div
              data-testid="student-photo-slot"
              className="grid size-28 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-input bg-secondary/40 text-muted-foreground"
            >
              <div className="text-center">
                <img 
                src="/Nooran.jpg"
                alt="Nooran"
                className="size-28 rounded-2xl object-cover"
                /> 
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Developed by</p>
              <p className="mt-1 font-display text-xl font-semibold leading-snug">Nooran Ahmed Mohamed Ghazy</p>
              <p className="mt-1 font-mono text-sm text-primary">ID 812765699</p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <GraduationCap className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Supervised by</p>
              <p className="font-medium">Dr. Mona Elbedwehy</p>
            </div>
          </div>
        </aside>
      </section>

      <div className="space-y-2 pt-4">
        <h2 className="text-3xl font-bold">Theory</h2>
        <p className="text-muted-foreground">The problem and the two techniques, in short.</p>
      </div>

      <SectionCard icon={<Coins className="size-5" aria-hidden />} title="The Coin Change problem">
        <p>
          We are given <strong className="text-foreground">n voucher types</strong>. Voucher <em>i</em> has a value{" "}
          <code className="font-mono text-primary">val[i]</code> and a fee{" "}
          <code className="font-mono text-primary">fee[i]</code>, and each type can be used as many times as needed.
          Given a target amount <strong className="text-foreground">A</strong>, the goal is to pay{" "}
          <strong className="text-foreground">exactly A</strong> with the{" "}
          <strong className="text-foreground">minimum total fee</strong>.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Input" value="vals, fees, A" />
          <Stat label="Output" value="vouchers + total fee" />
          <Stat label="Problem type" value="Minimization" />
        </div>
        <p>
          A <strong className="text-foreground">feasible solution</strong> is any set of vouchers whose values sum to
          A. The <strong className="text-foreground">optimal solution</strong> is the feasible one with the smallest
          total fee. If A cannot be formed, the answer is “no exact change”.
        </p>
        <div className="rounded-xl border border-primary/30 bg-primary/8 p-4">
          <p className="mb-2 text-sm font-medium text-primary">Example · vals = [1, 3, 4], fees = [1, 2, 5], A = 6</p>
          <ul className="grid gap-2 text-sm sm:grid-cols-3">
            <li>4 + 1 + 1 → fee 7</li>
            <li>1 + 1 + 1 + 1 + 1 + 1 → fee 6</li>
            <li className="font-medium text-success">3 + 3 → fee 4 (optimal)</li>
          </ul>
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard tone="greedy" icon={<Zap className="size-5" aria-hidden />} title="Greedy technique">
          <p>
            Greedy solves an optimization problem by making the{" "}
            <strong className="text-foreground">best choice available at the current step</strong>, using only the
            information it has now. Every decision is <strong className="text-foreground">irrevocable</strong>: once
            made, it is never changed.
          </p>
          <p>
            For Coin Change, the vouchers are sorted by a selection rule, then as many copies as fit are taken from
            each voucher in order. It is very fast, but the answer is not guaranteed to be optimal — and it can even
            fail when a solution exists.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Stat tone="greedy" label="Time" value="O(n log n)" />
            <Stat tone="greedy" label="Space" value="O(n)" />
          </div>
          <Link to="/greedy" className="inline-flex items-center gap-1.5 font-medium text-greedy hover:underline">
            Read more about Greedy <ArrowRight className="size-4" aria-hidden />
          </Link>
        </SectionCard>

        <SectionCard tone="dp" icon={<Table2 className="size-5" aria-hidden />} title="Dynamic Programming">
          <p>
            Dynamic Programming is a design technique for problems defined by recurrences with{" "}
            <strong className="text-foreground">overlapping subproblems</strong>. Each smaller subproblem is solved{" "}
            <strong className="text-foreground">once</strong> and stored in a table, and the final answer is built
            from that table.
          </p>
          <Formula>{`dp[0] = 0
dp[a] = min( dp[a - val[i]] + fee[i] )   for val[i] <= a`}</Formula>
          <div className="grid grid-cols-2 gap-3">
            <Stat tone="dp" label="Time" value="O(n × A)" />
            <Stat tone="dp" label="Space" value="O(A)" />
          </div>
          <Link to="/dynamic" className="inline-flex items-center gap-1.5 font-medium text-dp hover:underline">
            Read more about DP <ArrowRight className="size-4" aria-hidden />
          </Link>
        </SectionCard>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Explore the project">
        {EXPLORE.map((e) => (
          <Link
            key={e.to}
            to={e.to}
            className="surface group p-5 transition-colors hover:border-primary/50 hover:bg-secondary/40"
          >
            <e.icon className={`size-6 ${e.tone}`} aria-hidden />
            <h3 className="mt-3 text-lg font-semibold">{e.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{e.text}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
              Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ))}
      </section>
    </Page>
  );
}