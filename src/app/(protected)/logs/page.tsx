"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Loader2 } from "lucide-react";
import { format, startOfDay, startOfWeek, startOfMonth, subDays } from "date-fns";

interface ScanLog {
  id: string;
  driver_id: string;
  driver_name: string;
  vehicle_registration_number: string;
  scanned_at: string;
  verified_by: string;
  entry_exit?: string;
  status?: string;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [entryExitFilter, setEntryExitFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [exporting, setExporting] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (entryExitFilter !== "all") {
        params.append("entryExit", entryExitFilter);
      }
      if (dateFilter !== "all") {
        const now = new Date();
        let dateFrom: Date;
        switch (dateFilter) {
          case "today":
            dateFrom = startOfDay(now);
            break;
          case "week":
            dateFrom = startOfWeek(now, { weekStartsOn: 1 });
            break;
          case "month":
            dateFrom = startOfMonth(now);
            break;
          case "7days":
            dateFrom = subDays(now, 7);
            break;
          case "30days":
            dateFrom = subDays(now, 30);
            break;
          default:
            dateFrom = new Date(0);
        }
        params.append("dateFrom", dateFrom.toISOString());
        params.append("dateTo", now.toISOString());
      }
      const url = `/api/scan-logs${params.toString() ? `?${params.toString()}` : ""}`;
      const response = await fetch(url);
      const data = await response.json();
      if (Array.isArray(data)) {
        setLogs(data);
      } else if (data.logs) {
        setLogs(data.logs);
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [entryExitFilter, dateFilter]);

  const getEntryExitBadge = (status?: string) => {
    switch (status) {
      case "entering":
        return <Badge className="bg-green-500 hover:bg-green-600">Entering</Badge>;
      case "leaving":
        return <Badge className="bg-red-500 hover:bg-red-600">Leaving</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const exportToExcel = async () => {
    setExporting(true);
    try {
      const xlsx = await import("xlsx");
      const exportData = logs.map((log) => ({
        "Driver Name": log.driver_name || "Unknown",
        "Vehicle Number": log.vehicle_registration_number || "Unknown",
        "Entry/Exit": log.entry_exit || "Unknown",
        "Verified By": log.verified_by || "Unknown",
        "Date & Time": format(new Date(log.scanned_at), "PPpp"),
      }));
      const worksheet = xlsx.utils.json_to_sheet(exportData);
      const workbook = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(workbook, worksheet, "Scan Logs");
      const fileName = `scan-logs-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
      xlsx.writeFile(workbook, fileName);
    } catch (error) {
      console.error("Failed to export:", error);
      alert("Failed to export. Make sure xlsx package is installed.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Scan Logs</CardTitle>
              <CardDescription>View all vehicle scan records</CardDescription>
            </div>
            <Button onClick={exportToExcel} disabled={exporting || logs.length === 0}>
              {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              Export to Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Entry/Exit</label>
              <Select value={entryExitFilter} onValueChange={setEntryExitFilter}>
                <SelectTrigger><SelectValue placeholder="Filter by status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="entering">Entering</SelectItem>
                  <SelectItem value="leaving">Leaving</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Date Range</label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger><SelectValue placeholder="Filter by date" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No scan logs found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Driver Name</TableHead>
                    <TableHead>Vehicle Number</TableHead>
                    <TableHead>Entry/Exit</TableHead>
                    <TableHead>Verified By</TableHead>
                    <TableHead>Date & Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">{log.driver_name || "Unknown"}</TableCell>
                      <TableCell>{log.vehicle_registration_number || "Unknown"}</TableCell>
                      <TableCell>{getEntryExitBadge(log.entry_exit)}</TableCell>
                      <TableCell>{log.verified_by || "Unknown"}</TableCell>
                      <TableCell>{format(new Date(log.scanned_at), "PPpp")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="mt-4 text-sm text-muted-foreground">Showing {logs.length} record{logs.length !== 1 ? "s" : ""}</div>
        </CardContent>
      </Card>
    </div>
  );
}
