import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Image as ImageIcon, Pause, Play, RotateCcw, SkipForward, Table2, Zap } from "lucide-react";
import { Page, PageHeader, SectionCard } from "@/components/blocks";
import { dpMinFee, greedy, TEST_CASES, type GreedyResult } from "@/lib/coin-change";
import { cn } from "@/lib/utils";
import greedyPlot from "@/assets/greedy_visual.png.asset.json";
import dpPlot from "@/assets/dp_visual.png.asset.json";

const TITLE = "Visualization — Coin Change";
const DESC = "Interactive visualization of the Greedy and Dynamic Programming solutions to the fee-weighted Coin Change problem.";

export const Route = createFileRoute("/visualization")({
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
  component: VisualizationPage,
});

const MAX_AMOUNT = 40;
const MAX_VOUCHERS = 6;

type Parsed = { ok: true; vals: number[]; fees: number[]; amount: number } | { ok: false; error: string };

function parseList(text: string): number[] {
  return text
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
}

function parseInputs(valsText: string, feesText: string, amountText: string): Parsed {
  const vals = parseList(valsText);
  const fees = parseList(feesText);
  const amount = Number(amountText);
  const positiveInt = (n: number) => Number.isInteger(n) && n >= 1;
  if (vals.length === 0) return { ok: false, error: "Enter at least one voucher value." };
  if (vals.length > MAX_VOUCHERS) return { ok: false, error: `Use at most ${MAX_VOUCHERS} voucher types.` };
  if (!vals.every(positiveInt) || !fees.every(positiveInt))
    return { ok: false, error: "Values and fees must be positive whole numbers." };
  if (new Set(vals).size !== vals.length) return { ok: false, error: "Voucher values must be different." };
  if (vals.length !== fees.length) return { ok: false, error: "Enter one fee for each voucher value." };
  if (!positiveInt(amount) || amount > MAX_AMOUNT)
    return { ok: false, error: `The amount A must be a whole number from 1 to ${MAX_AMOUNT}.` };
  return { ok: true, vals, fees, amount };
}

const color = (index: number) => `var(--chart-${(index % 6) + 1})`;

function GreedyRow({ name, result, amount, optimal }: { name: string; result: GreedyResult; amount: number; optimal: number | null }) {
  const failed = result.left > 0;
  const status = failed
    ? `FAILED · remaining ${result.left}`
    : result.fee === optimal
      ? `fee ${result.fee} · optimal`
      : `fee ${result.fee} · not optimal`;
  return (
    <div data-testid={`greedy-${name.toLowerCase()}`} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-foreground">
          <span className="font-medium">{name}</span>{" "}
          <span className="text-muted-foreground">· order {result.order.map((v) => v.value).join(" → ")}</span>
        </p>
        <span
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-xs font-medium",
            failed
              ? "border-destructive/30 bg-destructive/12 text-destructive"
              : result.fee === optimal
                ? "border-success/30 bg-success/12 text-success"
                : "border-greedy/30 bg-greedy/12 text-greedy",
          )}
        >
          {status}
        </span>
      </div>
      <div className="flex h-11 w-full overflow-hidden rounded-lg border border-border bg-secondary/40">
        {result.used.map((v, i) => (
          <div
            key={i}
            title={`voucher ${v.value}, fee ${v.fee}`}
            className="grid place-items-center border-r border-background font-mono text-sm font-semibold text-background"
            style={{ width: `${(v.value / amount) * 100}%`, backgroundColor: color(v.index) }}
          >
            {v.value}
          </div>
        ))}
        {failed ? (
          <div
            className="hatch grid place-items-center font-mono text-xs text-destructive"
            style={{ width: `${(result.left / amount) * 100}%` }}
          >
            {result.left}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function VisualizationPage() {
  const [valsText, setValsText] = useState("1, 3, 4");
  const [feesText, setFeesText] = useState("1, 2, 5");
  const [amountText, setAmountText] = useState("6");
  // step = how many amounts of the DP table are filled; null = whole table.
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const parsed = useMemo(() => parseInputs(valsText, feesText, amountText), [valsText, feesText, amountText]);
  const amount = parsed.ok ? parsed.amount : 0;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        const next = (s ?? amount) + 1;
        if (next >= amount) {
          setPlaying(false);
          return null;
        }
        return next;
      });
    }, 600);
    return () => window.clearInterval(id);
  }, [playing, amount]);

  const reset = () => {
    setPlaying(false);
    setStep(null);
  };
  const update = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    reset();
  };

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";

  return (
    <Page>
      <PageHeader
        eyebrow="Interactive"
        title="Visualization"
        lead="Pick a test case or type your own vouchers, then watch how Greedy and Dynamic Programming build the amount."
      />

      <section className="surface space-y-5 p-6 sm:p-8" aria-label="Inputs">
        <div className="flex flex-wrap gap-2">
          {TEST_CASES.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setValsText(t.vals.join(", "));
                setFeesText(t.fees.join(", "));
                setAmountText(String(t.amount));
                reset();
              }}
              className="rounded-full border border-border px-4 py-1.5 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-secondary"
            >
              Test {i + 1} <span className="text-muted-foreground">· {t.note}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Voucher values</span>
            <input className={inputCls} value={valsText} onChange={update(setValsText)} />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Fees</span>
            <input className={inputCls} value={feesText} onChange={update(setFeesText)} />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Amount A (1–{MAX_AMOUNT})</span>
            <input className={inputCls} inputMode="numeric" value={amountText} onChange={update(setAmountText)} />
          </label>
        </div>
        {parsed.ok ? (
          <div className="flex flex-wrap gap-2">
            {parsed.vals.map((v, i) => (
              <span key={v} className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1 text-sm">
                <span className="size-3 rounded-full" style={{ backgroundColor: color(i) }} aria-hidden />
                value {v} · fee {parsed.fees[i]}
              </span>
            ))}
          </div>
        ) : (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/12 px-4 py-2.5 text-sm text-destructive">
            {parsed.error}
          </p>
        )}
      </section>

      {parsed.ok ? (
        <Results
          vals={parsed.vals}
          fees={parsed.fees}
          amount={parsed.amount}
          step={step ?? parsed.amount}
          playing={playing}
          onPlay={() => {
            setStep(0);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onNext={() => {
            setPlaying(false);
            setStep((s) => {
              const next = (s ?? parsed.amount) + 1;
              return next >= parsed.amount ? null : next;
            });
          }}
          onRestart={() => {
            setPlaying(false);
            setStep(0);
          }}
        />
      ) : null}

      <SectionCard icon={<ImageIcon className="size-5" aria-hidden />} title="Plots from the Python code">
        <p>The original figures produced by greedy_visual.py and DP_visual.py with matplotlib.</p>
        <div className="grid gap-5">
          <figure className="space-y-2">
            <img
              src={greedyPlot.url}
              alt="Greedy plot: vouchers chosen by each strategy for the three tests, and Greedy running time against the amount A"
              width={1920}
              height={823}
              loading="lazy"
              className="h-auto w-full rounded-xl border border-border"
            />
            <figcaption className="text-sm">Greedy — vouchers chosen (hatched = could not finish) and running time.</figcaption>
          </figure>
          <figure className="space-y-2">
            <img
              src={dpPlot.url}
              alt="DP plot: the dp table for vouchers 1, 3, 4 with the optimal path outlined, and DP running time growing linearly with A"
              width={1920}
              height={823}
              loading="lazy"
              className="h-auto w-full rounded-xl border border-border"
            />
            <figcaption className="text-sm">Dynamic Programming — the dp table (thick border = optimal path) and running time.</figcaption>
          </figure>
        </div>
      </SectionCard>
    </Page>
  );
}

function Results({
  vals,
  fees,
  amount,
  step,
  playing,
  onPlay,
  onPause,
  onNext,
  onRestart,
}: {
  vals: number[];
  fees: number[];
  amount: number;
  step: number;
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onRestart: () => void;
}) {
  const largest = useMemo(() => greedy(vals, fees, amount, "largest"), [vals, fees, amount]);
  const ratio = useMemo(() => greedy(vals, fees, amount, "ratio"), [vals, fees, amount]);
  const dp = useMemo(() => dpMinFee(vals, fees, amount), [vals, fees, amount]);
  const done = step >= amount;
  const maxFee = Math.max(1, ...dp.dp.filter(Number.isFinite));
  const onPath = new Set(done ? dp.path : []);
  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-40";

  return (
    <>
      <SectionCard tone="greedy" icon={<Zap className="size-5" aria-hidden />} title="Greedy: vouchers chosen">
        <p>Each block is one voucher; its width is its value. A hatched block is the part Greedy could not pay.</p>
        <GreedyRow name="Largest" result={largest} amount={amount} optimal={dp.fee} />
        <GreedyRow name="Ratio" result={ratio} amount={amount} optimal={dp.fee} />
      </SectionCard>

      <SectionCard tone="dp" icon={<Table2 className="size-5" aria-hidden />} title="Dynamic Programming: the dp table">
        <p>
          Each bar is <code className="font-mono text-dp">dp[a]</code>, the minimum fee for amount a, coloured by the
          last voucher used. Outlined bars form the optimal path back from A to 0.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {playing ? (
            <button type="button" className={btn} onClick={onPause}>
              <Pause className="size-4" aria-hidden /> Pause
            </button>
          ) : (
            <button type="button" className={cn(btn, "border-dp/40 text-dp")} onClick={onPlay}>
              <Play className="size-4" aria-hidden /> Play from start
            </button>
          )}
          <button type="button" className={btn} onClick={onNext} disabled={done}>
            <SkipForward className="size-4" aria-hidden /> Next step
          </button>
          <button type="button" className={btn} onClick={onRestart}>
            <RotateCcw className="size-4" aria-hidden /> Restart
          </button>
          <span className="text-sm" data-testid="dp-progress">
            Filled {Math.min(step, amount)} of {amount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="flex h-64 items-end gap-1.5" style={{ minWidth: `${(amount + 1) * 2.75}rem` }}>
            {dp.dp.map((fee, a) => {
              const known = a <= step;
              const reachable = Number.isFinite(fee);
              const pick = dp.pick[a] ?? -1;
              return (
                <div key={a} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div className="mb-1 text-center font-mono text-[11px] leading-tight text-foreground">
                    {!known ? "?" : !reachable ? "∞" : a === 0 ? "0" : `${fee}`}
                    <span className="block text-muted-foreground">
                      {!known ? " " : a === 0 ? "start" : reachable ? `coin ${vals[pick]}` : "none"}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "rounded-t-md transition-all duration-300",
                      !known && "border border-dashed border-input",
                      known && !reachable && "hatch border border-destructive/40",
                      onPath.has(a) && "outline-2 -outline-offset-2 outline-foreground",
                    )}
                    style={{
                      height: !known || !reachable ? "0.5rem" : `${Math.max(3, (fee / maxFee) * 70)}%`,
                      backgroundColor: known && reachable ? (a === 0 ? "var(--muted-foreground)" : color(pick)) : undefined,
                    }}
                  />
                  <div className="mt-1 border-t border-border pt-1 text-center font-mono text-xs text-muted-foreground">{a}</div>
                </div>
              );
            })}
          </div>
        </div>

        <p data-testid="dp-result" className="rounded-xl border border-border bg-secondary/50 px-4 py-3 text-foreground">
          {!done
            ? "Filling the table…"
            : dp.used
              ? `Optimal: ${dp.used.map((v) => v.value).join(" + ")} = ${amount}, total fee ${dp.fee}`
              : `No exact change: ${amount} cannot be formed with these vouchers.`}
        </p>
      </SectionCard>

      <SectionCard icon={<BarChart3 className="size-5" aria-hidden />} title="Result summary">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Greedy · Largest", value: largest.left > 0 ? "FAILED" : `fee ${largest.fee}`, tone: "text-greedy" },
            { label: "Greedy · Ratio", value: ratio.left > 0 ? "FAILED" : `fee ${ratio.fee}`, tone: "text-greedy" },
            { label: "Dynamic Programming", value: dp.fee === null ? "no exact change" : `fee ${dp.fee}`, tone: "text-dp" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-secondary/50 p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <p className={cn("mt-1 font-mono text-lg font-medium", s.tone)}>{s.value}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}
