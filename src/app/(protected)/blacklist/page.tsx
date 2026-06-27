"use client";

import { useState, useEffect } from "react";
import { useAuthUser } from "@/lib/hooks/use-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  AlertTriangle,
  AlertCircle,
  Trash2,
  Plus,
  Search,
  Loader2,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";

type BlacklistedDriver = {
  id: string;
  full_name: string;
  phone_number: string;
  email: string;
  vehicle_registration_number: string;
  vehicle_type: string;
  vehicle_model: string;
  vehicle_color: string;
  status: "suspended" | "blacklisted";
  blacklist_reason?: string;
  blacklist_date?: string;
  blacklist_by?: string;
};

export default function BlacklistPage() {
  const { user } = useAuthUser();
  const [drivers, setDrivers] = useState<BlacklistedDriver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<BlacklistedDriver[]>(
    [],
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [isAddingToBlacklist, setIsAddingToBlacklist] = useState(false);
  const [isRemovingFromBlacklist, setIsRemovingFromBlacklist] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [selectedDriver, setSelectedDriver] =
    useState<BlacklistedDriver | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states for adding to blacklist
  const [allDrivers, setAllDrivers] = useState<any[]>([]);
  const [selectedDriverToAdd, setSelectedDriverToAdd] = useState<any>(null);
  const [blacklistAction, setBlacklistAction] = useState("suspend");
  const [blacklistReason, setBlacklistReason] = useState("");

  useEffect(() => {
    fetchBlacklistedDrivers();
    fetchAllDrivers();
  }, []);

  useEffect(() => {
    filterDrivers();
  }, [drivers, searchTerm, filterStatus]);

  const fetchBlacklistedDrivers = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/blacklist?status=${filterStatus === "all" ? "all" : filterStatus}`,
      );
      const data = await response.json();

      if (response.ok) {
        setDrivers(data.drivers || []);
      } else {
        console.error("[Blacklist] failed to fetch drivers", data);
        setError(data.error || "Failed to fetch blacklisted drivers");
      }
    } catch (err: any) {
      console.error("[Blacklist] fetch error:", err);
      setError(err.message || "Error fetching blacklisted drivers");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDrivers = async () => {
    try {
      const response = await fetch("/api/drivers/lookup?all=true");
      const data = await response.json();

      if (response.ok) {
        // Filter out already blacklisted drivers
        const availableDrivers = (data.drivers || []).filter(
          (d: any) => d.status === "active",
        );
        setAllDrivers(availableDrivers);
      }
    } catch (err) {
      console.error("Error fetching drivers:", err);
    }
  };

  const filterDrivers = () => {
    let filtered = drivers;

    if (searchTerm) {
      filtered = filtered.filter(
        (d) =>
          d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.vehicle_registration_number
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((d) => d.status === filterStatus);
    }

    setFilteredDrivers(filtered);
  };

  const handleAddToBlacklist = async () => {
    if (!selectedDriverToAdd || !blacklistReason.trim()) {
      setError("Please select a driver and provide a reason");
      return;
    }

    try {
      setIsAddingToBlacklist(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/blacklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId: selectedDriverToAdd.id,
          action: blacklistAction,
          reason: blacklistReason,
          adminEmail: user?.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Driver ${blacklistAction}ed successfully`);
        setShowAddDialog(false);
        setSelectedDriverToAdd(null);
        setBlacklistReason("");
        setBlacklistAction("suspend");
        fetchBlacklistedDrivers();
        fetchAllDrivers();
      } else {
        setError(data.error || "Failed to add driver to blacklist");
      }
    } catch (err: any) {
      setError(err.message || "Error adding driver to blacklist");
    } finally {
      setIsAddingToBlacklist(false);
    }
  };

  const handleRemoveFromBlacklist = async () => {
    if (!selectedDriver) return;

    try {
      setIsRemovingFromBlacklist(true);
      setError("");
      setSuccess("");

      const response = await fetch(`/api/blacklist/${selectedDriver.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminEmail: user?.email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Driver removed from blacklist successfully");
        setShowRemoveDialog(false);
        setSelectedDriver(null);
        fetchBlacklistedDrivers();
        fetchAllDrivers();
      } else {
        setError(data.error || "Failed to remove driver from blacklist");
      }
    } catch (err: any) {
      setError(err.message || "Error removing driver from blacklist");
    } finally {
      setIsRemovingFromBlacklist(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "blacklisted":
        return "destructive";
      case "suspended":
        return "secondary";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      <PageHero
        title="Blacklist Management"
        description="Manage suspended and blacklisted drivers and vehicles"
      />

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-50 border-green-200">
          <AlertCircle className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">{success}</AlertTitle>
        </Alert>
      )}

      <div className="flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by driver name or vehicle registration..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="blacklisted">Blacklisted</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add to Blacklist
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Blacklisted & Suspended Drivers ({filteredDrivers.length})
          </CardTitle>
          <CardDescription>
            View and manage drivers with access restrictions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredDrivers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No blacklisted or suspended drivers found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Driver Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Vehicle Registration</TableHead>
                    <TableHead>Vehicle Details</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrivers.map((driver) => (
                    <TableRow key={driver.id}>
                      <TableCell className="font-medium">
                        {driver.full_name}
                      </TableCell>
                      <TableCell>{driver.phone_number}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {driver.vehicle_registration_number}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">
                            {driver.vehicle_type}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {driver.vehicle_model} • {driver.vehicle_color}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(driver.status)}>
                          {driver.status.charAt(0).toUpperCase() +
                            driver.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {driver.blacklist_reason}
                      </TableCell>
                      <TableCell className="text-sm">
                        {driver.blacklist_date
                          ? new Date(driver.blacklist_date).toLocaleDateString()
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedDriver(driver);
                            setShowRemoveDialog(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add to Blacklist Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Driver to Blacklist</DialogTitle>
            <DialogDescription>
              Select a driver and provide a reason for the restriction
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Select Driver
              </label>
              {allDrivers.length === 0 ? (
                <div className="border rounded-lg p-4 text-center text-muted-foreground">
                  No active drivers available
                </div>
              ) : (
                <Select
                  value={selectedDriverToAdd?.id || ""}
                  onValueChange={(value) => {
                    const driver = allDrivers.find((d) => d.id === value);
                    setSelectedDriverToAdd(driver || null);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a driver" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72 overflow-y-auto">
                    {allDrivers.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id}>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{driver.full_name}</span>
                          <span className="text-xs text-muted-foreground">
                            {driver.vehicle_registration_number}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {selectedDriverToAdd && (
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="text-sm font-medium">
                    ✅ Selected: {selectedDriverToAdd.full_name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {selectedDriverToAdd.vehicle_registration_number}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Action</label>
              <Select
                value={blacklistAction}
                onValueChange={setBlacklistAction}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="suspend">Suspend</SelectItem>
                  <SelectItem value="blacklist">Blacklist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Reason</label>
              <Textarea
                placeholder="Enter the reason for this restriction..."
                value={blacklistReason}
                onChange={(e) => setBlacklistReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              disabled={isAddingToBlacklist}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddToBlacklist}
              disabled={isAddingToBlacklist}
              className="gap-2"
            >
              {isAddingToBlacklist && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Add to {blacklistAction === "blacklist" ? "Blacklist" : "Suspend"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove from Blacklist Dialog */}
      <Dialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove from Blacklist</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove {selectedDriver?.full_name} from
              the blacklist? They will regain access to the campus.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRemoveDialog(false)}
              disabled={isRemovingFromBlacklist}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveFromBlacklist}
              disabled={isRemovingFromBlacklist}
              className="gap-2"
            >
              {isRemovingFromBlacklist && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Remove from Blacklist
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
