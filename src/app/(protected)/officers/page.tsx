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
  Eye,
  Edit,
  Clock,
  Undo2,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";

type Officer = {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  station?: string;
  status: "active" | "inactive";
  createdBy: string;
  createdAt: string;
  lastLogin?: string;
};

type ActionType = "deactivate" | "reactivate" | "permanentDelete" | null;

export default function OfficersManagementPage() {
  const { user } = useAuthUser();
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [filteredOfficers, setFilteredOfficers] = useState<Officer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    phoneNumber: "",
    station: "",
    password: "",
  });

  useEffect(() => {
    fetchOfficers();
  }, []);

  useEffect(() => {
    filterOfficers();
  }, [officers, searchTerm, statusFilter]);

  const fetchOfficers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/officers");
      const data = await response.json();

      if (response.ok) {
        setOfficers(data.officers || []);
      } else {
        setError(data.error || "Failed to fetch officers");
      }
    } catch (err: any) {
      setError(err.message || "Error fetching officers");
    } finally {
      setLoading(false);
    }
  };

  const filterOfficers = () => {
    let filtered = officers;

    if (searchTerm) {
      filtered = filtered.filter(
        (o) =>
          o.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.email.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((o) => o.status === statusFilter);
    }

    setFilteredOfficers(filtered);
  };

  const handleCreateOfficer = async () => {
    if (!formData.email || !formData.fullName || !formData.password) {
      setError("Email, name, and password are required");
      return;
    }

    try {
      setIsCreating(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/officers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          adminEmail: user?.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Officer created successfully");
        setShowCreateDialog(false);
        setFormData({
          email: "",
          fullName: "",
          phoneNumber: "",
          station: "",
          password: "",
        });
        fetchOfficers();
      } else {
        setError(data.error || "Failed to create officer");
      }
    } catch (err: any) {
      setError(err.message || "Error creating officer");
    } finally {
      setIsCreating(false);
    }
  };

  const handleOfficerAction = async () => {
    if (!selectedOfficer || !actionType) return;

    try {
      setIsProcessing(true);
      setError("");
      setSuccess("");

      let response;

      if (actionType === "deactivate") {
        response = await fetch(`/api/officers/${selectedOfficer.id}`, {
          method: "DELETE",
        });
      } else if (actionType === "reactivate") {
        response = await fetch(`/api/officers/${selectedOfficer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "active" }),
        });
      } else if (actionType === "permanentDelete") {
        response = await fetch(
          `/api/officers/${selectedOfficer.id}?permanent=true`,
          {
            method: "DELETE",
          },
        );
      }

      if (!response) return;

      const data = await response.json();

      if (response.ok) {
        let successMsg = "";
        if (actionType === "deactivate")
          successMsg = "Officer deactivated successfully";
        else if (actionType === "reactivate")
          successMsg = "Officer reactivated successfully";
        else if (actionType === "permanentDelete")
          successMsg = "Officer permanently deleted";

        setSuccess(successMsg);
        setShowActionDialog(false);
        setSelectedOfficer(null);
        setActionType(null);
        fetchOfficers();
      } else {
        setError(data.error || "Operation failed");
      }
    } catch (err: any) {
      setError(err.message || "Error processing officer action");
    } finally {
      setIsProcessing(false);
    }
  };

  const openActionDialog = (officer: Officer, action: ActionType) => {
    setSelectedOfficer(officer);
    setActionType(action);
    setShowActionDialog(true);
  };

  const getStatusColor = (status: string) => {
    return status === "active" ? "default" : "secondary";
  };

  const getActionDialogContent = () => {
    if (!selectedOfficer) return null;

    switch (actionType) {
      case "deactivate":
        return {
          title: "Deactivate Officer",
          description: `Are you sure you want to deactivate ${selectedOfficer.fullName}? They will no longer be able to log in.`,
          buttonLabel: "Deactivate",
          buttonVariant: "destructive" as const,
        };
      case "reactivate":
        return {
          title: "Reactivate Officer",
          description: `Reactivate ${selectedOfficer.fullName}? They will be able to log in again.`,
          buttonLabel: "Reactivate",
          buttonVariant: "default" as const,
        };
      case "permanentDelete":
        return {
          title: "Permanently Delete Officer",
          description: `This will permanently delete ${selectedOfficer.fullName}'s account and remove all records. This action cannot be undone.`,
          buttonLabel: "Delete Permanently",
          buttonVariant: "destructive" as const,
        };
      default:
        return null;
    }
  };

  const dialogContent = getActionDialogContent();

  return (
    <div className="space-y-6">
      <PageHero
        title="Officer Management"
        description="Create and manage scanning officers"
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
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Officer
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Officers ({filteredOfficers.length})</CardTitle>
          <CardDescription>
            Manage scanning personnel and their access
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredOfficers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No officers found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Station</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOfficers.map((officer) => (
                    <TableRow key={officer.id}>
                      <TableCell className="font-medium">
                        {officer.fullName}
                      </TableCell>
                      <TableCell className="text-sm">{officer.email}</TableCell>
                      <TableCell>{officer.phoneNumber || "-"}</TableCell>
                      <TableCell>{officer.station || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(officer.status)}>
                          {officer.status.charAt(0).toUpperCase() +
                            officer.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {officer.lastLogin ? (
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            {new Date(officer.lastLogin).toLocaleDateString()}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Never</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {officer.status === "active" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Deactivate officer"
                              onClick={() =>
                                openActionDialog(officer, "deactivate")
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Reactivate officer"
                              onClick={() =>
                                openActionDialog(officer, "reactivate")
                              }
                            >
                              <Undo2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Delete permanently"
                            onClick={() =>
                              openActionDialog(officer, "permanentDelete")
                            }
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Officer Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Officer</DialogTitle>
            <DialogDescription>
              Add a new scanning officer to the system
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Full Name *
              </label>
              <Input
                placeholder="Officer name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Email Address *
              </label>
              <Input
                type="email"
                placeholder="officer@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Password *
              </label>
              <Input
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Phone Number
              </label>
              <Input
                type="tel"
                placeholder="+234 xxx xxxx xxx"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNumber: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Station/Gate Assignment
              </label>
              <Input
                placeholder="e.g., North Gate, Main Entrance"
                value={formData.station}
                onChange={(e) =>
                  setFormData({ ...formData, station: e.target.value })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateOfficer}
              disabled={isCreating}
              className="gap-2"
            >
              {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Officer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Officer Action Dialog */}
      {dialogContent && (
        <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{dialogContent.title}</DialogTitle>
              <DialogDescription>{dialogContent.description}</DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowActionDialog(false);
                  setActionType(null);
                }}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                variant={dialogContent.buttonVariant}
                onClick={handleOfficerAction}
                disabled={isProcessing}
                className="gap-2"
              >
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                {dialogContent.buttonLabel}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
