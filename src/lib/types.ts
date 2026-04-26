import type { Timestamp } from "firebase/firestore";

export type Driver = {
  id: string;
  fullName: string;
  nin: string;
  passportPhotoUrl: string;
  phoneNumber: string;
  email: string;
  address: string;
  vehicleRegistrationNumber: string;
  vehicleType: string;
  vehicleColor: string;
  vehicleModel: string;
  qrCodeUrl: string;
  registrationDate: Timestamp;
  // Blacklist fields
  status: "active" | "suspended" | "blacklisted" | "inactive";
  isBlacklisted: boolean;
  blacklistReason?: string;
  blacklistDate?: Timestamp;
  blacklistBy?: string;
  // Permit expiry fields
  permitExpiryDate?: Timestamp;
  autoRenew?: boolean;
  lastRenewedDate?: Timestamp;
  renewalReminderSent?: boolean;
};

export type ScanLog = {
  id: string;
  driverId: string;
  driverName: string;
  vehicleRegistrationNumber: string;
  scannedAt: Timestamp;
  verifiedBy: string;
  status: "Verified" | "Not Found";
  entryExit?: "entering" | "leaving" | "unknown";
};

export type Incident = {
  id: string;
  driverId: string;
  vehicleRegistrationNumber: string;
  incidentType:
    | "violation"
    | "accident"
    | "unauthorized_access"
    | "suspicious_activity"
    | "other";
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  reportedBy: string;
  reportedAt: Timestamp;
  resolved: boolean;
  resolutionNotes?: string;
  resolvedBy?: string;
  resolvedAt?: Timestamp;
  createdAt: Timestamp;
};

export type AnalyticsData = {
  totalScans: number;
  totalDrivers: number;
  activeDrivers: number;
  blacklistedDrivers: number;
  expiringPermits: number;
  totalIncidents: number;
  highSeverityIncidents: number;
  scansByEntry: {
    entering: number;
    leaving: number;
  };
  topDriversByScan: Array<{
    driverId: string;
    driverName: string;
    scanCount: number;
  }>;
  incidentsByType: Record<string, number>;
  scansOverTime: Array<{
    date: string;
    count: number;
  }>;
};

export type Officer = {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  station?: string;
  status: "active" | "inactive";
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLogin?: Timestamp;
  passwordResetRequired?: boolean;
};

export type OfficerSession = {
  officer: Officer;
  token: string;
  expiresAt: number;
};
