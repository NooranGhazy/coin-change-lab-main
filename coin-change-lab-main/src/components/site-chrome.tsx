import { Link } from "@tanstack/react-router";
import { Coins } from "lucide-react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/greedy", label: "Greedy" },
  { to: "/dynamic", label: "Dynamic Programming" },
  { to: "/visualization", label: "Visualization" },
  { to: "/comparison", label: "Comparison" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
            <Coins className="size-5" aria-hidden />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Coin Change <span className="text-muted-foreground">Lab</span>
          </span>
        </Link>
        <nav aria-label="Main" className="-mx-1 flex gap-1 overflow-x-auto">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          Developed by <span className="font-medium text-foreground">Nooran Ahmed Mohamed Ghazy</span> · ID
          812765699
        </p>
        <p>
          Supervised by <span className="font-medium text-foreground">Dr. Mona Elbedwehy</span> · Algorithms course
          project
        </p>
      </div>
    </footer>
  );
}
