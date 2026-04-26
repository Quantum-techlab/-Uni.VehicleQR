"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "@/lib/supabase-client";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Loader2,
  Search,
  ArrowLeft,
  LogOut as SignOut,
} from "lucide-react";

type ScanLog = {
  id: string;
  driver_name: string;
  vehicle_registration_number: string;
  scanned_at: string;
  verified_by: string;
  officer_name?: string;
  officer_station?: string;
  entry_exit?: string;
  status: string;
};

export default function OfficerScansPage() {
  const router = useRouter();
  const [scans, setScans] = useState<ScanLog[]>([]);
  const [filteredScans, setFilteredScans] = useState<ScanLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [officer, setOfficer] = useState<{
    id: string;
    email: string;
    fullName: string;
    station?: string;
  } | null>(null);
  const [filterType, setFilterType] = useState("all"); // "all", "my_scans"
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Check if officer is logged in via Supabase Auth
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Verify user is an officer
      const response = await fetch("/api/officers/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: session.user.email }),
      });

      if (!response.ok) {
        await supabaseClient.auth.signOut();
        router.push("/login");
        return;
      }

      // Get officer details
      const officerRes = await fetch(
        `/api/officers?email=${encodeURIComponent(session.user.email)}`,
      );
      if (officerRes.ok) {
        const data = await officerRes.json();
        const officerData = data.officers[0];
        setOfficer({
          id: officerData.id,
          email: officerData.email,
          fullName: officerData.fullName,
          station: officerData.station,
        });
      } else {
        setOfficer({
          id: session.user.id,
          email: session.user.email || "",
          fullName: session.user.email?.split("@")[0] || "Officer",
          station: undefined,
        });
      }

      fetchScans(session.user.id);
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    filterScans();
  }, [scans, filterType, searchTerm]);

  const fetchScans = async (officerId: string) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/officers/scans?limit=200`);
      const data = await response.json();

      if (response.ok) {
        setScans(data.scans || []);
      } else {
        setError(data.error || "Failed to fetch scans");
      }
    } catch (err: any) {
      setError(err.message || "Error fetching scans");
    } finally {
      setLoading(false);
    }
  };

  const filterScans = () => {
    let filtered = scans;

    // Filter by type (all or my scans)
    if (filterType === "my_scans" && officer) {
      filtered = filtered.filter((s) => s.officer_name === officer.fullName);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.vehicle_registration_number
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    setFilteredScans(filtered);
  };

  const handleLogout = async () => {
    await supabaseClient.auth.signOut();
    router.push("/login");
  };

  if (!officer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-light to-white p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push("/officer/scan")}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Scan
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-maroon">Scan History</h1>
              <p className="text-muted-foreground">{officer.fullName}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <SignOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search driver or vehicle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter scans" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Scans</SelectItem>
              <SelectItem value="my_scans">My Scans Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Scan History Table */}
        <Card>
          <CardHeader>
            <CardTitle>Scan Records ({filteredScans.length})</CardTitle>
            <CardDescription>
              {filterType === "my_scans"
                ? `Scans made by ${officer.fullName}`
                : "All scans across the campus"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredScans.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No scans found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Driver</TableHead>
                      <TableHead>Vehicle Registration</TableHead>
                      <TableHead>Entry/Exit</TableHead>
                      <TableHead>Officer</TableHead>
                      <TableHead>Station</TableHead>
                      <TableHead>Scanned At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredScans.map((scan) => (
                      <TableRow key={scan.id}>
                        <TableCell className="font-medium">
                          {scan.driver_name}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {scan.vehicle_registration_number}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              scan.entry_exit === "entering"
                                ? "default"
                                : scan.entry_exit === "leaving"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {scan.entry_exit === "entering"
                              ? "Entering"
                              : scan.entry_exit === "leaving"
                                ? "Leaving"
                                : "Unknown"}
                          </Badge>
                        </TableCell>
                        <TableCell>{scan.officer_name || "-"}</TableCell>
                        <TableCell>{scan.officer_station || "-"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(scan.scanned_at).toLocaleString()}
                        </TableCell>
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
