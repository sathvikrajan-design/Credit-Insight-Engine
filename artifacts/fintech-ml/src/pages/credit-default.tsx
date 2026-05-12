import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetCreditDefaultMetrics, 
  useGetCreditDefaultCalibration,
  useGetCreditDefaultScorecard,
  useGetCreditDefaultRoc,
  useGetCreditDefaultFeatureImportance,
  usePredictCreditDefault
} from "@workspace/api-client-react";
import { DashboardHeader } from "@/components/dashboard/header";
import { KPICard, CHART_COLORS } from "@/components/dashboard/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, ReferenceLine
} from "recharts";
import { CSVLink } from "react-csv";
import { Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function CreditDefault() {
  const queryClient = useQueryClient();
  const metrics = useGetCreditDefaultMetrics();
  const calibration = useGetCreditDefaultCalibration();
  const scorecard = useGetCreditDefaultScorecard();
  const roc = useGetCreditDefaultRoc();
  const featureImportance = useGetCreditDefaultFeatureImportance();
  const predictMutation = usePredictCreditDefault();

  const loading = metrics.isLoading || calibration.isLoading || scorecard.isLoading || roc.isLoading || featureImportance.isLoading ||
                  metrics.isFetching || calibration.isFetching || scorecard.isFetching || roc.isFetching || featureImportance.isFetching;

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  const [formData, setFormData] = useState({
    loan_amount: 15000,
    annual_income: 65000,
    dti: 18.5,
    credit_history_months: 120,
    num_delinquencies: 0,
    employment_length: 5,
    home_ownership: "MORTGAGE",
    loan_purpose: "debt_consolidation",
    credit_score: 720
  });

  const handlePredict = () => {
    predictMutation.mutate({ data: formData });
  };

  const formatPercent = (val: number) => `${(val * 100).toFixed(1)}%`;
  const formatNum = (val: number) => val.toFixed(3);

  const calibrationData = useMemo(() => {
    if (!calibration.data) return [];
    return calibration.data.map(d => ({
      ...d,
      perfect: d.mean_predicted
    }));
  }, [calibration.data]);

  const rocData = useMemo(() => {
    if (!roc.data) return [];
    // Downsample if too large, but assume backend provides reasonable points
    return roc.data.map(d => ({
      fpr: d.fpr,
      tpr: d.tpr,
      threshold: d.threshold
    }));
  }, [roc.data]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <DashboardHeader 
        title="Credit Default Prediction" 
        subtitle="LightGBM model trained on Lending Club portfolio"
        onRefresh={handleRefresh}
        loading={loading}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard title="AUC-ROC" value={metrics.data ? formatNum(metrics.data.auc_roc) : "-"} loading={loading} valueColor={CHART_COLORS.primary} />
        <KPICard title="KS Stat" value={metrics.data ? formatNum(metrics.data.ks_statistic) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Gini" value={metrics.data ? formatNum(metrics.data.gini) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Brier Score" value={metrics.data ? formatNum(metrics.data.brier_score) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="Default Rate" value={metrics.data ? formatPercent(metrics.data.default_rate) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
        <KPICard title="F1 Score" value={metrics.data ? formatNum(metrics.data.f1) : "-"} loading={loading} valueColor={CHART_COLORS.blue} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 rounded-sm border-border bg-card">
          <CardHeader className="pb-3 border-b border-border">
            <CardTitle className="text-sm font-semibold">Real-time Inference</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Loan Amount ($)</Label>
                <Input type="number" value={formData.loan_amount} onChange={e => setFormData({...formData, loan_amount: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Annual Income ($)</Label>
                <Input type="number" value={formData.annual_income} onChange={e => setFormData({...formData, annual_income: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">DTI (%)</Label>
                <Input type="number" value={formData.dti} onChange={e => setFormData({...formData, dti: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Credit Score</Label>
                <Input type="number" value={formData.credit_score} onChange={e => setFormData({...formData, credit_score: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">History (Months)</Label>
                <Input type="number" value={formData.credit_history_months} onChange={e => setFormData({...formData, credit_history_months: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Delinquencies</Label>
                <Input type="number" value={formData.num_delinquencies} onChange={e => setFormData({...formData, num_delinquencies: Number(e.target.value)})} className="h-8 text-sm bg-background" />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Home Ownership</Label>
                <Select value={formData.home_ownership} onValueChange={v => setFormData({...formData, home_ownership: v})}>
                  <SelectTrigger className="h-8 text-sm bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MORTGAGE">Mortgage</SelectItem>
                    <SelectItem value="RENT">Rent</SelectItem>
                    <SelectItem value="OWN">Own</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handlePredict} disabled={predictMutation.isPending} className="w-full h-8 text-sm">
              {predictMutation.isPending ? "Computing..." : "Run Inference"}
            </Button>
            
            {predictMutation.data && (
              <div className="mt-4 p-4 border border-border bg-background rounded-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Prediction Result</span>
                  <Badge variant={predictMutation.data.decision === "APPROVE" ? "default" : "destructive"}>
                    {predictMutation.data.decision}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                  <div className="text-muted-foreground">Default Prob</div>
                  <div className="text-right font-mono font-semibold">{(predictMutation.data.probability * 100).toFixed(2)}%</div>
                  <div className="text-muted-foreground">Risk Band</div>
                  <div className="text-right font-mono">{predictMutation.data.risk_band}</div>
                  <div className="text-muted-foreground">Assigned Score</div>
                  <div className="text-right font-mono text-primary">{predictMutation.data.credit_score}</div>
                  <div className="text-muted-foreground">Latency</div>
                  <div className="text-right font-mono text-xs">{predictMutation.data.inference_ms}ms</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 rounded-sm border-border bg-card">
          <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
            <CardTitle className="text-sm font-semibold">SHAP Waterfall (Local Explanation)</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {predictMutation.data ? (
              <ResponsiveContainer width="100%" height={400} debounce={0}>
                <BarChart data={predictMutation.data.shap_values} layout="vertical" margin={{ left: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="none" />
                  <Tooltip 
                    cursor={{fill: "hsl(var(--muted)/0.3)"}} 
                    contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: 4, fontSize: 12}}
                    formatter={(val: number) => [val.toFixed(4), "SHAP Value"]}
                  />
                  <ReferenceLine x={0} stroke="hsl(var(--border))" />
                  <Bar dataKey="shap_value" radius={2}>
                    {predictMutation.data.shap_values.map((entry, i) => (
                      <cell key={`cell-${i}`} fill={entry.shap_value > 0 ? CHART_COLORS.red : CHART_COLORS.green} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[400px] flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-sm">
                Run inference to view local SHAP explanations
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-sm border-border bg-card">
          <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
            <CardTitle className="text-sm font-semibold">ROC Curve</CardTitle>
            {!loading && roc.data && (
              <CSVLink data={rocData} filename="roc-curve.csv" className="text-muted-foreground hover:text-foreground transition-colors print:hidden">
                <Download className="w-4 h-4" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? <Skeleton className="w-full h-[300px]" /> : (
              <ResponsiveContainer width="100%" height={300} debounce={0}>
                <LineChart data={rocData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="fpr" type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <YAxis type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <Tooltip contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontSize: 12}} />
                  <ReferenceLine stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" segment={[{x:0, y:0}, {x:1, y:1}]} />
                  <Line type="stepAfter" dataKey="tpr" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-sm border-border bg-card">
          <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
            <CardTitle className="text-sm font-semibold">Calibration Curve</CardTitle>
            {!loading && calibration.data && (
              <CSVLink data={calibrationData} filename="calibration.csv" className="text-muted-foreground hover:text-foreground transition-colors print:hidden">
                <Download className="w-4 h-4" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? <Skeleton className="w-full h-[300px]" /> : (
              <ResponsiveContainer width="100%" height={300} debounce={0}>
                <ComposedChart data={calibrationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mean_predicted" type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <YAxis type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <Tooltip contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontSize: 12}} />
                  <Line type="monotone" dataKey="perfect" stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" dot={false} isAnimationActive={false} name="Perfect Calibration" />
                  <Line type="monotone" dataKey="fraction_positive" stroke={CHART_COLORS.blue} strokeWidth={2} dot={{r: 3, fill: CHART_COLORS.blue}} isAnimationActive={false} name="Model Calibration" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-sm border-border bg-card">
          <CardHeader className="pb-2 flex-row items-center justify-between border-b border-border">
            <CardTitle className="text-sm font-semibold">Global Feature Importance</CardTitle>
            {!loading && featureImportance.data && (
              <CSVLink data={featureImportance.data} filename="feature-importance.csv" className="text-muted-foreground hover:text-foreground transition-colors print:hidden">
                <Download className="w-4 h-4" />
              </CSVLink>
            )}
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? <Skeleton className="w-full h-[400px]" /> : (
              <ResponsiveContainer width="100%" height={400} debounce={0}>
                <BarChart data={featureImportance.data?.slice(0, 15)} layout="vertical" margin={{ left: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="none" />
                  <Tooltip cursor={{fill: "hsl(var(--muted)/0.3)"}} contentStyle={{backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: 4, fontSize: 12}} />
                  <Bar dataKey="importance" fill={CHART_COLORS.blue} radius={[0, 2, 2, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-sm border-border bg-card">
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-sm font-semibold">Model Scorecard</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? <Skeleton className="w-full h-[400px] m-4" /> : (
              <div className="max-h-[400px] overflow-auto">
                <Table>
                  <TableHeader className="bg-background sticky top-0 z-10">
                    <TableRow>
                      <TableHead className="text-xs h-8">Feature</TableHead>
                      <TableHead className="text-xs h-8">Bin</TableHead>
                      <TableHead className="text-xs h-8 text-right">Points</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scorecard.data?.features.map((f, i) => (
                      <TableRow key={i} className="h-8">
                        <TableCell className="text-xs py-1 font-mono">{f.feature}</TableCell>
                        <TableCell className="text-xs py-1 text-muted-foreground">{f.bin_label}</TableCell>
                        <TableCell className="text-xs py-1 text-right font-mono font-medium">{f.points > 0 ? `+${f.points}` : f.points}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
