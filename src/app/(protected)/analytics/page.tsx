"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  Loader2,
  TrendingUp,
  AlertCircle,
  Users,
  Activity,
  Clock,
  BarChart3,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";

const COLORS = ["#800000", "#D4AF37", "#FF6B6B", "#4ECDC4", "#45B7D1"];

type Analytics = {
  totalScans: number;
  totalDrivers: number;
  activeDrivers: number;
  blacklistedDrivers: number;
  expiringPermits: number;
  expiredPermits: number;
  totalIncidents: number;
  unresolvedIncidents: number;
  highSeverityIncidents: number;
  scansByEntry: {
    entering: number;
    leaving: number;
    unknown: number;
  };
  incidentsByType: Record<string, number>;
  incidentsBySeverity: Record<string, number>;
  topDriversByScan: Array<{
    driverId: string;
    driverName: string;
    scanCount: number;
  }>;
  scansTrend: Array<{
    date: string;
    count: number;
  }>;
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [daysBack, setDaysBack] = useState("30");

  useEffect(() => {
    fetchAnalytics();
  }, [daysBack]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/analytics?daysBack=${daysBack}`);
      const data = await response.json();

      if (response.ok) {
        setAnalytics(data.analytics);
      } else {
        setError(data.error || "Failed to fetch analytics");
      }
    } catch (err: any) {
      setError(err.message || "Error fetching analytics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="space-y-6">
        <PageHero
          title="Analytics & Reporting"
          description="Comprehensive insights into vehicle scans and security incidents"
        />
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Prepare chart data
  const incidentTypeData = Object.entries(analytics.incidentsByType).map(
    ([type, count]) => ({
      name: type.replace(/_/g, " ").toUpperCase(),
      value: count,
    }),
  );

  const incidentSeverityData = Object.entries(
    analytics.incidentsBySeverity,
  ).map(([severity, count]) => ({
    name: severity.charAt(0).toUpperCase() + severity.slice(1),
    value: count,
  }));

  const entryExitData = [
    { name: "Entering", value: analytics.scansByEntry.entering },
    { name: "Leaving", value: analytics.scansByEntry.leaving },
    { name: "Unknown", value: analytics.scansByEntry.unknown },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <PageHero
          title="Analytics & Reporting"
          description="Comprehensive insights into vehicle scans and security incidents"
        />

        <Select value={daysBack} onValueChange={setDaysBack}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalScans}</div>
            <p className="text-xs text-muted-foreground">
              Vehicle entry/exit events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Drivers</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalDrivers}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.activeDrivers} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blacklisted</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.blacklistedDrivers}
            </div>
            <p className="text-xs text-muted-foreground">
              Drivers with restrictions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Expiring Permits
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.expiringPermits + analytics.expiredPermits}
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics.expiredPermits} expired
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Incidents Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Incidents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.totalIncidents}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {analytics.unresolvedIncidents} unresolved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Critical Severity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {analytics.highSeverityIncidents}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Entry vs Exit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-2xl font-bold">
                  {analytics.scansByEntry.entering}
                </div>
                <p className="text-xs text-muted-foreground">Entering</p>
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {analytics.scansByEntry.leaving}
                </div>
                <p className="text-xs text-muted-foreground">Leaving</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scans Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Scans Over Time</CardTitle>
            <CardDescription>Daily vehicle scan activity</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.scansTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  stroke="#888888"
                  style={{ fontSize: "12px" }}
                />
                <YAxis stroke="#888888" style={{ fontSize: "12px" }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#800000"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Entry vs Exit */}
        <Card>
          <CardHeader>
            <CardTitle>Entry vs Exit Distribution</CardTitle>
            <CardDescription>Vehicle movement patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={entryExitData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Incidents by Type */}
        {incidentTypeData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Type</CardTitle>
              <CardDescription>
                Distribution of incident categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incidentTypeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#800000" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Incidents by Severity */}
        {incidentSeverityData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Severity</CardTitle>
              <CardDescription>Severity distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={incidentSeverityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Top Drivers by Scans */}
      {analytics.topDriversByScan.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Drivers by Scan Frequency</CardTitle>
            <CardDescription>Most frequent vehicle entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Driver Name</TableHead>
                    <TableHead className="text-right">Scans</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics.topDriversByScan.map((driver, index) => (
                    <TableRow key={driver.driverId}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>{driver.driverName}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {driver.scanCount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {analytics.totalScans === 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Data</AlertTitle>
          <AlertDescription>
            No scan or incident data available for the selected period.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
