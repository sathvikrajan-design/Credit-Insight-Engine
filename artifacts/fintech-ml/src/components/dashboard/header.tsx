import { Printer, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  lastRefreshed?: string | null;
  onRefresh: () => void;
  loading: boolean;
}

export function DashboardHeader({ title, subtitle, lastRefreshed, onRefresh, loading }: DashboardHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        {lastRefreshed && (
          <p className="text-xs text-muted-foreground mt-2 font-mono">Last updated: {lastRefreshed}</p>
        )}
      </div>
      <div className="flex items-center gap-2 print:hidden">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => window.print()}
          className="h-8 px-3"
        >
          <Printer className="w-3.5 h-3.5 mr-2" />
          Export
        </Button>
        <Button 
          variant="default" 
          size="sm" 
          onClick={onRefresh}
          disabled={loading}
          className="h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>
    </div>
  );
}
