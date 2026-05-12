import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetFraudMetrics,
  usePredictFraud,
  useGetFraudThresholdAnalysis,
  useGetFraudLatencyDistribution,
  useGetFraudRecentPredictions
} from "@workspace/api-client-react";
import { DashboardHeader } from "@/components/dashboard/header";
import { KPICard, CHART_COLORS } from "@/components/dashboard/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from "recharts";
import { CSVLink } from "react-csv";
import { Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function FraudDetection() {
  const queryClient = useQueryClient();
  const metrics = useGetFraudMetrics();
  const threshold = useGetFraudThresholdAnalysis();
  const latency = useGetFraudLatencyDistribution();
  const recent = useGetFraudRecentPredictions();
  const predictMutation = usePredictFraud();

  const loading = metrics.isLoading || threshold.isLoading || latency.isLoading || recent.isLoading ||
                  metrics.isFetching || threshold.isFetching || latency.isFetching || recent.isFetching;

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  const [formData, setFormData] = useState({
    amount: 150.00,
    hour_of_day: 14,
    day_of_week: 3,
    merchant_category: "retail",
    distance_from_home: 5.2,
    num_transactions_1h: 1,
    num_transactions_24h: 3,
    is_online: true,
    card_present: false
  });

  const handlePredict = () => {
    predictMutation.mutate({ data: formData });
  };

  const formatPercent = (val: number) => `${(val * 100).toFixed(2)}%`;
  const formatNum = (val: number) => val.toFixed(3);

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <DashboardHeader 
        title="Fraud Detection Pipeline" 
        subtitle="XGBoost real-time inference monitoring"
        onRefresh={handleRefresh}
        loading={loading}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <KPICard title="AUC-PR" value={metrics.data ? formatNum(metrics.data.auc_pr) : "-"} loading={loading} valueColor={CHART_COLORS.primary} />
        <KPICard title="AUC-ROC" value={metrics.data ? formatNum(metrics.data.auc_roc) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Precision" value={metrics.data ? formatNum(metrics.data.precision) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Recall" value={metrics.data ? formatNum(metrics.data.recall) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="F1 Score" value={metrics.data ? formatNum(metrics.data.f1) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Detection Rate" value={metrics.data ? formatPercent(metrics.data.detection_rate) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="FPR" value={metrics.data ? formatPercent(metrics.data.false_positive_rate) : "-"} loading={loading} valueColor={CHART_COLORS.red} />
      </div>

      <Card className="rounded-sm border-border bg-card">
        <CardContent className="p-0 flex border-b border-border divide-x divide-border">
          <div className="flex-1 p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">Avg Latency</p>
            <p className="text-xl font-mono text-foreground">{metrics.data?.avg_inference_ms.toFixed(1) || "-"} ms</p>
          </div>
          <div className="flex-1 p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">P50 Latency</p>
            <p className="text-xl font-mono text-foreground">{metrics.data?.p50_inference_ms.toFixed(1) || "-"} ms</p>
          </div>
          <div className="flex-1 p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">P95 Latency</p>
            <p className="text-xl font-mono text-orange-500">{metrics.data?.p95_inference_ms.toFixed(1) || "-"} ms</p>
          </div>
          <div className="flex-1 p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">P99 Latency</p>
            <p className="text-xl font-mono text-red-500">{metrics.data?.p99_inference_ms.toFixed(1) || "-"} ms</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 rounded-sm border-border bg-card flex flex-col">
          <CardHeader className="pb-3 border-b border-border">
            <CardTitle className="text-sm font-semibold">Live Transaction Testing</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 flex-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Amount ($)</Label>
                <Input type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Distance (km)</Label>
                <Input type="number" value={formData.distance_from_home} onChange={e => setFormData({...formData, distance_from_home: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Hour of Day</Label>
                <Input type="number" min={0} max={23} value={formData.hour_of_day} onChange={e => setFormData({...formData, hour_of_day: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Day of Week</Label>
                <Input type="number" min={0} max={6} value={formData.day_of_week} onChange={e => setFormData({...formData, day_of_week: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Tx 1H</Label>
                <Input type="number" value={formData.num_transactions_1h} onChange={e => setFormData({...formData, num_transactions_1h: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Tx 24H</Label>
                <Input type="number" value={formData.num_transactions_24h} onChange={e => setFormData({...formData, num_transactions_24h: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="col-span-2 flex justify-between items-center bg-background p-2 rounded border border-border">
                <Label className="text-xs cursor-pointer">Is Online</Label>
                <Switch checked={formData.is_online} onCheckedChange={(c) => setFormData({...formData, is_online: c})} />
              </div>
              <div className="col-span-2 flex justify-between items-center bg-background p-2 rounded border border-border">
                <Label className="text-xs cursor-pointer">Card Present</Label>
                <Switch checked={formData.card_present} onCheckedChange={(c) => setFormData({...formData, card_present: c})} />
              </div>
            </div>
            <Button onClick={handlePredict} disabled={predictMutation.isPending} className="w-full h-8 text-sm mt-4">
              {predictMutation.isPending ? "Evaluating..." : "Evaluate Transaction"}
            </Button>

            {predictMutation.data && (
              <div className="mt-4 p-4 border border-border bg-background rounded-sm animate-in fade-in zoom-in duration-300">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium">Engine Decision</span>
                  <Badge variant={
                    predictMutation.data.decision === "APPROVE" ? "default" : 
                    predictMutation.data.decision === "REVIEW" ? "secondary" : "destructive"
                  }>
                    {predictMutation.data.decision}
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground text-xs">Fraud Probability</span>
                    <span className="font-mono font-bold text-xs">{(predictMutation.data.fraud_probability * 100).toFixed(2)}%</span>
                  </div>
                  <Progress value={predictMutation.data.fraud_probability * 100} className={`h-1.5 ${predictMutation.data.is_fraud ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`} />
                  <div className="flex justify-between pt-2">
                    <span className="text-muted-foreground text-xs">Risk Level</span>
                    <span className="font-mono text-xs">{predictMutation.data.risk_level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground text-xs">Latency</span>
                    <span className="font-mono text-xs">{predictMutation.data.inference_ms}ms</span>
                  </div>
                </div>
                {predictMutation.data.top_reasons.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <span className="text-xs text-muted-foreground block mb-2">Key Drivers</span>
                    <ul className="text-xs space-y-1 list-disc list-inside pl-4 text-foreground/80">
                      {predictMutation.data.top_reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-sm border-border bg-card">
            <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
              <CardTitle className="text-sm font-semibold">Precision-Recall Tradeoff (Thresholds)</CardTitle>
              {!loading && threshold.data && (
                <CSVLink data={threshold.data} filename="thresholds.csv" className="text-muted-foreground hover:text-foreground transition-colors print:hidden">
                  <Download className="w-4 h-4" />
                </CSVLink>
              )}
            </CardHeader>
            <CardContent className="pt-4">
              {loading ? <Skeleton className="w-full h-[250px]" /> : (
                <ResponsiveContainer width="100%" height={250} debounce={0}>
                  <LineChart data={threshold.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="threshold" type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <YAxis type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <Tooltip contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontSize: 12}} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="precision" name="Precision" stroke={CHART_COLORS.blue} strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="recall" name="Recall" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="f1" name="F1 Score" stroke={CHART_COLORS.purple} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-sm border-border bg-card">
            <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
              <CardTitle className="text-sm font-semibold">Inference Latency Distribution</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {loading ? <Skeleton className="w-full h-[200px]" /> : (
                <ResponsiveContainer width="100%" height={200} debounce={0}>
                  <BarChart data={latency.data?.buckets}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="bucket_ms" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <Tooltip contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontSize: 12}} cursor={{fill: "hsl(var(--muted)/0.3)"}} />
                    <Bar dataKey="count" name="Count" fill={CHART_COLORS.blue} radius={[2, 2, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="rounded-sm border-border bg-card">
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold">Recent Live Predictions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? <Skeleton className="w-full h-[300px] m-4" /> : (
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader className="bg-background sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="text-xs h-8">Timestamp</TableHead>
                    <TableHead className="text-xs h-8">Txn ID</TableHead>
                    <TableHead className="text-xs h-8 text-right">Amount</TableHead>
                    <TableHead className="text-xs h-8">Category</TableHead>
                    <TableHead className="text-xs h-8">Fraud Prob</TableHead>
                    <TableHead className="text-xs h-8">Decision</TableHead>
                    <TableHead className="text-xs h-8 text-right">Latency</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.data?.map((row, i) => (
                    <TableRow key={row.transaction_id || i} className="h-8">
                      <TableCell className="text-xs py-1 text-muted-foreground whitespace-nowrap">{new Date(row.timestamp).toLocaleTimeString()}</TableCell>
                      <TableCell className="text-xs py-1 font-mono">{row.transaction_id}</TableCell>
                      <TableCell className="text-xs py-1 text-right">${row.amount.toFixed(2)}</TableCell>
                      <TableCell className="text-xs py-1 text-muted-foreground">{row.merchant_category}</TableCell>
                      <TableCell className="text-xs py-1">
                        <div className="flex items-center gap-2">
                          <Progress value={row.fraud_probability * 100} className={`w-16 h-1.5 ${row.is_fraud ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`} />
                          <span className="font-mono w-10 text-right">{(row.fraud_probability * 100).toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs py-1">
                        <Badge variant={row.decision === "APPROVE" ? "default" : row.decision === "REVIEW" ? "secondary" : "destructive"} className="text-[10px] px-1.5 py-0">
                          {row.decision}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs py-1 text-right font-mono text-muted-foreground">{row.inference_ms}ms</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
