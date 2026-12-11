import { useState, type ReactNode } from "react";
import { Check, CheckCircle2, Copy, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "greedy" | "dp" | "primary";

const toneText: Record<Tone, string> = {
  greedy: "text-greedy",
  dp: "text-dp",
  primary: "text-primary",
};
const toneBg: Record<Tone, string> = {
  greedy: "bg-greedy/12 text-greedy border-greedy/30",
  dp: "bg-dp/12 text-dp border-dp/30",
  primary: "bg-primary/12 text-primary border-primary/30",
};

export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">{children}</div>;
}

export function Pill({ tone = "primary", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        toneBg[tone],
      )}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  tone = "primary",
  eyebrow,
  title,
  lead,
}: {
  tone?: Tone;
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <header className="max-w-3xl space-y-4">
      <Pill tone={tone}>{eyebrow}</Pill>
      <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
      <p className="text-lg leading-relaxed text-muted-foreground">{lead}</p>
    </header>
  );
}

export function SectionCard({
  tone = "primary",
  icon,
  title,
  children,
  className,
}: {
  tone?: Tone;
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("surface p-6 sm:p-8", className)}>
      <div className="mb-4 flex items-center gap-3">
        {icon ? (
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border", toneBg[tone])}>
            {icon}
          </span>
        ) : null}
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
      </div>
      <div className="space-y-4 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export function Stat({ tone = "primary", label, value }: { tone?: Tone; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/50 p-4">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-lg font-medium", toneText[tone])}>{value}</p>
    </div>
  );
}

export function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="surface p-6 sm:p-8">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
          <CheckCircle2 className="size-5 text-success" aria-hidden /> Advantages
        </h2>
        <ul className="space-y-3">
          {pros.map((p) => (
            <li key={p} className="flex gap-3 text-muted-foreground">
              <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="surface p-6 sm:p-8">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
          <XCircle className="size-5 text-destructive" aria-hidden /> Disadvantages
        </h2>
        <ul className="space-y-3">
          {cons.map((c) => (
            <li key={c} className="flex gap-3 text-muted-foreground">
              <XCircle className="mt-1 size-4 shrink-0 text-destructive" aria-hidden />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Formula({ children }: { children: ReactNode }) {
  return (
    <pre
      dir="ltr"
      className="overflow-x-auto rounded-xl border border-border bg-code p-4 font-mono text-sm leading-relaxed text-foreground"
    >
      {children}
    </pre>
  );
}

const TOKEN =
  /("""[\s\S]*?"""|#[^\n]*|f?"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:def|return|for|in|if|else|elif|while|import|from|as|lambda|and|or|not|None|True|False)\b|\b\d+(?:\.\d+)?(?:e\d+)?\b|\b[A-Za-z_]\w*(?=\())/g;

function tokenClass(tok: string): string {
  if (tok.startsWith('"""') || tok.startsWith("#")) return "text-muted-foreground italic";
  if (/^f?["']/.test(tok)) return "text-success";
  if (/^\d/.test(tok)) return "text-chart-4";
  if (/^(def|return|for|in|if|else|elif|while|import|from|as|lambda|and|or|not|None|True|False)$/.test(tok))
    return "text-chart-3";
  return "text-chart-5";
}

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    const idx = m.index;
    if (idx > last) out.push(code.slice(last, idx));
    out.push(
      <span key={key++} className={tokenClass(m[0])}>
        {m[0]}
      </span>,
    );
    last = idx + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeBlock({ filename, code, tone = "primary" }: { filename: string; code: string; tone?: Tone }) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n").length;
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-code shadow-glow">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2">
          <span className={cn("size-2.5 shrink-0 rounded-full bg-current", toneText[tone])} aria-hidden />
          <span className="truncate font-mono text-sm text-foreground">{filename}</span>
          <span className="shrink-0 text-xs text-muted-foreground">Python · {lines} lines</span>
        </span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(code).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </figcaption>
      <div dir="ltr" className="flex overflow-x-auto text-[13px] leading-6">
        <pre aria-hidden className="select-none py-4 pl-4 pr-3 text-right font-mono text-muted-foreground/50">
          {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
        </pre>
        <pre className="py-4 pr-6 font-mono text-foreground">
          <code>{highlight(code.replace(/\n$/, ""))}</code>
        </pre>
      </div>
    </figure>
  );
}

export function DataTable({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead className="bg-secondary/70 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => (
                <td key={j} className={cn("px-4 py-3 align-top", j === 0 ? "font-medium text-foreground" : "text-muted-foreground")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
