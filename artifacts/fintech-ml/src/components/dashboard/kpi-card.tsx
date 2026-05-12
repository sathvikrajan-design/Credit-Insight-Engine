import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface KPICardProps {
  title: string;
  value: string | number;
  loading?: boolean;
  valueColor?: string;
  subtitle?: React.ReactNode;
}

export function KPICard({ title, value, loading, valueColor = "#3b82f6", subtitle }: KPICardProps) {
  return (
    <Card className="rounded-sm border-border bg-card">
      <CardContent className="p-5">
        <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{title}</p>
        {loading ? (
          <Skeleton className="h-8 w-24 mt-2" />
        ) : (
          <p className="text-2xl font-mono font-semibold mt-1" style={{ color: valueColor }}>
            {value}
          </p>
        )}
        {subtitle && <div className="mt-1">{subtitle}</div>}
      </CardContent>
    </Card>
  );
}

export const CHART_COLORS = {
  blue: "#3b82f6",
  purple: "#8b5cf6",
  green: "#10b981",
  red: "#ef4444",
  orange: "#f97316",
  primary: "#f97316"
};
