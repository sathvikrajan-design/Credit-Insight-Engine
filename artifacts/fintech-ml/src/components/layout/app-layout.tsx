import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Activity, ShieldAlert, Sun, Moon, Database } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 text-primary">
            <Database className="w-5 h-5" />
            <span className="font-bold text-lg tracking-tight text-foreground">CreditIQ</span>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          <Link
            href="/credit-default"
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location === "/credit-default" || location === "/" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
          >
            <Activity className="w-4 h-4" />
            Credit Default Risk
          </Link>
          <Link
            href="/fraud"
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location === "/fraud" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
          >
            <ShieldAlert className="w-4 h-4" />
            Fraud Detection
          </Link>
        </nav>
        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground font-mono">v1.0.4-prod</span>
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-background">
        {children}
      </main>
    </div>
  );
}
