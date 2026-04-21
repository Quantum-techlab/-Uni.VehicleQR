# UniIlorin VehicleQR: Complete Software Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Core Features](#core-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Prerequisites](#prerequisites)
6. [Installation & Setup](#installation--setup)
7. [Environment Configuration](#environment-configuration)
8. [Database Schema](#database-schema)
9. [Project Structure](#project-structure)
10. [Components Documentation](#components-documentation)
11. [API Endpoints Documentation](#api-endpoints-documentation)
12. [Authentication & Security](#authentication--security)
13. [File Upload & Storage](#file-upload--storage)
14. [QR Code Generation](#qr-code-generation)
15. [UI Components & Styling](#ui-components--styling)
16. [Form Management & Validation](#form-management--validation)
17. [Error Handling](#error-handling)
18. [Deployment Guide](#deployment-guide)
19. [Development Workflow](#development-workflow)
20. [Troubleshooting](#troubleshooting)
21. [Performance Optimization](#performance-optimization)
22. [Testing & Quality Assurance](#testing--quality-assurance)
23. [Contributing Guidelines](#contributing-guidelines)
24. [License](#license)

---

## Project Overview

### What is UniIlorin VehicleQR?

UniIlorin VehicleQR is a comprehensive web-based vehicle and driver verification system designed specifically for the University of Ilorin campus. It replaces outdated manual gate-pass and vehicle identification methods with a modern, secure, and efficient QR code-based verification system.

### Purpose

The system enables:

- **Rapid vehicle verification** at campus gates using QR code scanning
- **Centralized driver and vehicle registration** with complete driver profiles
- **Real-time scan logging and auditing** for security compliance
- **Secure document management** (passport photos, QR codes)
- **Administrative oversight** through an intuitive dashboard

### Target Users

- **University Admins**: Register drivers and vehicles, manage system
- **Security Personnel**: Scan QR codes to verify vehicle access
- **Campus Operations**: View audit logs and generate reports

---

## Core Features

### 1. **Admin Dashboard**

- Real-time overview of system statistics
- Quick access to key functions
- Recent scan history display
- Driver and vehicle search capabilities
- Analytics and reporting

### 2. **Driver & Vehicle Registration**

- Secure registration form with validation
- Passport photo upload with automatic compression (max 2MB)
- Automatic QR code generation for each vehicle
- Vehicle details capture (type, color, model, registration number)
- Duplicate vehicle registration prevention
- Real-time form validation with user feedback

### 3. **QR Code Scanning & Verification**

- Mobile-responsive camera-based QR code scanner
- Real-time scanning feedback
- Instant driver and vehicle information display
- Entry/exit gate tracking
- Scan logging with timestamps

### 4. **Detailed Driver Profiles**

- Complete driver information display
- Passport photo verification
- Vehicle specifications
- Generated QR code display
- PDF export functionality for QR codes
- Download QR code for printing

### 5. **Scan History & Auditing**

- Comprehensive log of all vehicle scans
- Filter by date range, driver, or vehicle
- Entry/exit tracking
- Verification status tracking
- Export to Excel for reporting

### 6. **Enhanced UI/UX**

- 3D animated QR code visualization on landing page
- Features carousel showcasing key system capabilities
- Responsive design for all device sizes
- Smooth animations with Framer Motion
- Accessible components with proper ARIA labels

---

## Technology Stack

### Frontend Technologies

| Technology         | Version | Purpose                                        |
| ------------------ | ------- | ---------------------------------------------- |
| **Next.js**        | 15.0.5  | React framework with App Router and API routes |
| **React**          | 18.3.1  | UI library for building components             |
| **TypeScript**     | 5.x     | Type-safe JavaScript development               |
| **Tailwind CSS**   | 3.4.1   | Utility-first CSS framework for styling        |
| **ShadCN UI**      | Latest  | Pre-built accessible components                |
| **Framer Motion**  | 11.2.10 | Animation library for smooth transitions       |
| **Embla Carousel** | 8.6.0   | Carousel component for features display        |

### State Management & Forms

| Technology              | Version | Purpose                               |
| ----------------------- | ------- | ------------------------------------- |
| **React Hook Form**     | 7.54.2  | Efficient form state management       |
| **Zod**                 | 3.24.2  | TypeScript-first schema validation    |
| **@hookform/resolvers** | 4.1.3   | Integration between Hook Form and Zod |

### Backend & Database

| Technology                | Version | Purpose                                        |
| ------------------------- | ------- | ---------------------------------------------- |
| **Supabase**              | Latest  | PostgreSQL database + authentication + storage |
| **@supabase/supabase-js** | 2.76.1  | Supabase JavaScript client                     |

### Utilities & Libraries

| Technology       | Version | Purpose                             |
| ---------------- | ------- | ----------------------------------- |
| **qrcode**       | 1.5.3   | QR code generation                  |
| **html5-qrcode** | 2.3.8   | QR code scanning                    |
| **jsPDF**        | 2.5.1   | PDF generation for QR code export   |
| **html2canvas**  | 1.4.1   | Canvas rendering for PDF conversion |
| **date-fns**     | 3.6.0   | Date formatting and manipulation    |
| **recharts**     | 2.15.1  | Data visualization charts           |
| **lucide-react** | 0.475.0 | Icon library                        |
| **xlsx**         | 0.18.5  | Excel export functionality          |

### Build & Development

| Technology  | Purpose             |
| ----------- | ------------------- |
| **PostCSS** | CSS transformation  |
| **Node.js** | Runtime environment |
| **npm**     | Package manager     |

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface Layer                      │
│  (Next.js Pages, React Components, Tailwind CSS Styling)    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────v────────────────────────────────────────┐
│                Application Layer                             │
│  (API Routes, Business Logic, Form Handling)                │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────v────────────────────────────────────────┐
│              Supabase Services Layer                         │
│  ┌──────────────────┬──────────────┬──────────────────┐     │
│  │  Authentication  │   Database   │   File Storage   │     │
│  │   (PostgREST)    │   (Postgres) │   (S3-like)      │     │
│  └──────────────────┴──────────────┴──────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
┌──────────────┐
│   Frontend   │
│  Components  │
└──────┬───────┘
       │
       ├─────────────────────────────────────┐
       │                                     │
       v                                     v
┌──────────────┐                    ┌──────────────┐
│ React Hooks  │                    │ Form State   │
│ (useAuth,    │                    │ (React Hook  │
│  useToast)   │                    │  Form + Zod) │
└──────┬───────┘                    └──────┬───────┘
       │                                   │
       └───────────────────┬───────────────┘
                           │
                           v
                  ┌──────────────────┐
                  │  Next.js API     │
                  │  Routes          │
                  └────────┬─────────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         v                 v                 v
    ┌────────┐        ┌────────┐      ┌──────────┐
    │Database│        │Storage │      │Auth Flow │
    │Queries │        │Upload  │      │Validation│
    │(Postgres)       │(S3)    │      │         │
    └────────┘        └────────┘      └──────────┘
         │                 │                 │
         └─────────────────┼─────────────────┘
                           │
                           v
                    ┌──────────────┐
                    │ Supabase     │
                    │ Cloud        │
                    └──────────────┘
```

---

## Prerequisites

Before setting up the project, ensure you have:

### System Requirements

- **Operating System**: Windows, macOS, or Linux
- **Processor**: Dual-core processor or better
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: At least 500MB for node_modules

### Software Requirements

| Software    | Minimum Version | Purpose            |
| ----------- | --------------- | ------------------ |
| **Node.js** | 18.x            | JavaScript runtime |
| **npm**     | 9.x             | Package manager    |
| **Git**     | 2.x             | Version control    |

### Accounts & Services

1. **Supabase Account**
   - Create at https://supabase.com
   - Create a new project
   - Get project URL and API keys

2. **GitHub Account** (for deployment)
   - Create at https://github.com
   - Fork or clone the repository

3. **Vercel Account** (optional, for deployment)
   - Create at https://vercel.com
   - Connect GitHub account

### Installation Steps

```bash
# 1. Install Node.js and npm
# Download from https://nodejs.org/

# 2. Verify installation
node --version  # Should show v18+
npm --version   # Should show 9+

# 3. Install Git
# Download from https://git-scm.com/

# 4. Verify Git installation
git --version   # Should show git version
```

---

## Installation & Setup

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/Quantum-techlab/Uni.VehicleQR.git

# Navigate to project directory
cd Uni.VehicleQR

# Verify project structure
ls -la
```

### Step 2: Install Dependencies

```bash
# Install all npm packages
npm install

# Verify installation
npm list --depth=0

# Expected key packages:
# - next@15.0.5
# - react@18.3.1
# - @supabase/supabase-js@2.76.1
# - react-hook-form@7.54.2
# - zod@3.24.2
```

### Step 3: Create Environment Variables File

Create a `.env.local` file in the root directory:

```bash
touch .env.local
```

### Step 4: Set Up Supabase Project

1. Go to https://supabase.com and sign in
2. Create a new project:
   - Project name: `Uni.VehicleQR`
   - Region: Select closest to your location
   - Password: Store securely
3. Wait for project initialization (2-3 minutes)

### Step 5: Create Database Tables

In Supabase dashboard, go to SQL Editor and run:

```sql
-- Create drivers table
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  nin VARCHAR(50) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  vehicle_registration_number VARCHAR(50) NOT NULL UNIQUE,
  vehicle_type VARCHAR(100) NOT NULL,
  vehicle_color VARCHAR(50) NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  passport_photo_url TEXT,
  qr_code_url TEXT,
  registration_date TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create scan_logs table
CREATE TABLE scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  driver_name VARCHAR(255),
  vehicle_registration_number VARCHAR(50),
  scanned_at TIMESTAMP DEFAULT NOW(),
  verified_by VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Verified',
  entry_exit VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_drivers_vehicle_reg ON drivers(vehicle_registration_number);
CREATE INDEX idx_scan_logs_driver_id ON scan_logs(driver_id);
CREATE INDEX idx_scan_logs_scanned_at ON scan_logs(scanned_at);
```

### Step 6: Create Storage Bucket

In Supabase dashboard:

1. Go to Storage > Buckets
2. Click "New bucket"
3. Name: `vehicleQrBucket`
4. Make public (uncheck "Private bucket")
5. Create two folders inside:
   - `passport/` - for passport photos
   - `QRcode/` - for generated QR codes

---

## Environment Configuration

### Required Environment Variables

Create `.env.local` with these variables:

```env
# Supabase Project Configuration
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]

# Supabase Service Role (Server-side only)
SUPABASE_URL=https://[PROJECT_ID].supabase.co
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SERVICE_ROLE_KEY]

# Storage Configuration
SUPABASE_BUCKET=vehicleQrBucket
SUPABASE_PASSPORT_FOLDER=passport
SUPABASE_QR_FOLDER=QRcode
```

### How to Get Your Keys

1. **Log into Supabase Dashboard**
2. **Project Settings** (bottom left)
3. **API** tab
4. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`

### Environment Variables Reference

| Variable                        | Type   | Purpose                    | Visibility      |
| ------------------------------- | ------ | -------------------------- | --------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | String | Supabase project endpoint  | Client & Server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | String | Public authentication key  | Client & Server |
| `SUPABASE_URL`                  | String | Server-side project URL    | Server only     |
| `SUPABASE_SERVICE_ROLE_KEY`     | String | Admin operations key       | Server only     |
| `SUPABASE_BUCKET`               | String | Storage bucket name        | Server only     |
| `SUPABASE_PASSPORT_FOLDER`      | String | Passport photo folder path | Server only     |
| `SUPABASE_QR_FOLDER`            | String | QR code folder path        | Server only     |

---

## Database Schema

### Drivers Table

Stores all registered driver and vehicle information.

```sql
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  nin VARCHAR(50) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  vehicle_registration_number VARCHAR(50) NOT NULL UNIQUE,
  vehicle_type VARCHAR(100) NOT NULL,
  vehicle_color VARCHAR(50) NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  passport_photo_url TEXT,
  qr_code_url TEXT,
  registration_date TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Drivers Table Schema Reference

| Column                        | Type         | Constraints      | Description                                |
| ----------------------------- | ------------ | ---------------- | ------------------------------------------ |
| `id`                          | UUID         | PRIMARY KEY      | Unique driver identifier                   |
| `full_name`                   | VARCHAR(255) | NOT NULL         | Driver's full legal name                   |
| `nin`                         | VARCHAR(50)  | NOT NULL         | National ID or valid ID number             |
| `phone_number`                | VARCHAR(20)  | NOT NULL         | Contact phone number                       |
| `email`                       | VARCHAR(255) | NOT NULL         | Driver's email address                     |
| `address`                     | TEXT         | NOT NULL         | Full residential address                   |
| `vehicle_registration_number` | VARCHAR(50)  | NOT NULL, UNIQUE | Vehicle plate/registration number          |
| `vehicle_type`                | VARCHAR(100) | NOT NULL         | Type (Car, Bus, Truck, etc.)               |
| `vehicle_color`               | VARCHAR(50)  | NOT NULL         | Vehicle color                              |
| `vehicle_model`               | VARCHAR(100) | NOT NULL         | Vehicle brand/model                        |
| `passport_photo_url`          | TEXT         | NULLABLE         | Signed URL to passport photo in storage    |
| `qr_code_url`                 | TEXT         | NULLABLE         | Signed URL to generated QR code in storage |
| `registration_date`           | TIMESTAMP    | DEFAULT NOW()    | When driver registered                     |
| `created_at`                  | TIMESTAMP    | DEFAULT NOW()    | Database record creation time              |

### Scan Logs Table

Records every vehicle scan for auditing and verification purposes.

```sql
CREATE TABLE scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  driver_name VARCHAR(255),
  vehicle_registration_number VARCHAR(50),
  scanned_at TIMESTAMP DEFAULT NOW(),
  verified_by VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Verified',
  entry_exit VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Scan Logs Table Schema Reference

| Column                        | Type         | Constraints        | Description                            |
| ----------------------------- | ------------ | ------------------ | -------------------------------------- |
| `id`                          | UUID         | PRIMARY KEY        | Unique scan log identifier             |
| `driver_id`                   | UUID         | FOREIGN KEY        | References drivers.id                  |
| `driver_name`                 | VARCHAR(255) | NULLABLE           | Driver name (denormalized for queries) |
| `vehicle_registration_number` | VARCHAR(50)  | NULLABLE           | Vehicle plate (denormalized)           |
| `scanned_at`                  | TIMESTAMP    | DEFAULT NOW()      | When QR code was scanned               |
| `verified_by`                 | VARCHAR(255) | NULLABLE           | Security personnel who scanned         |
| `status`                      | VARCHAR(50)  | DEFAULT 'Verified' | Verification status                    |
| `entry_exit`                  | VARCHAR(20)  | NULLABLE           | 'Entry' or 'Exit' designation          |
| `created_at`                  | TIMESTAMP    | DEFAULT NOW()      | Record creation timestamp              |

### Database Indexes

For optimal query performance, the following indexes are created:

```sql
CREATE INDEX idx_drivers_vehicle_reg ON drivers(vehicle_registration_number);
CREATE INDEX idx_scan_logs_driver_id ON scan_logs(driver_id);
CREATE INDEX idx_scan_logs_scanned_at ON scan_logs(scanned_at);
```

---

## Project Structure

```
Uni.VehicleQR/
├── src/
│   ├── app/
│   │   ├── (protected)/              # Routes requiring authentication
│   │   │   ├── layout.tsx            # Protected layout wrapper
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx          # Admin dashboard
│   │   │   ├── register-driver/
│   │   │   │   └── page.tsx          # Driver registration form
│   │   │   ├── drivers/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # Driver detail page
│   │   │   ├── scan/
│   │   │   │   └── page.tsx          # QR code scanner page
│   │   │   └── logs/
│   │   │       └── page.tsx          # Scan history logs page
│   │   ├── api/                      # Next.js API routes
│   │   │   ├── register-driver/
│   │   │   │   └── route.ts          # Driver registration endpoint
│   │   │   ├── drivers/
│   │   │   │   ├── lookup/
│   │   │   │   │   └── route.ts      # Driver lookup endpoint
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts      # Get driver by ID endpoint
│   │   │   ├── scan/
│   │   │   │   └── route.ts          # QR scan logging endpoint
│   │   │   ├── scan-logs/
│   │   │   │   └── route.ts          # Retrieve scan logs endpoint
│   │   │   └── dashboard/
│   │   │       └── route.ts          # Dashboard statistics endpoint
│   │   ├── login/
│   │   │   └── page.tsx              # Admin login page
│   │   ├── layout.tsx                # Root layout (HTML structure)
│   │   ├── page.tsx                  # Landing page
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   ├── auth-provider.tsx         # Auth context provider
│   │   ├── icons.tsx                 # Custom icon components
│   │   ├── qr-code-scanner.tsx       # QR scanner component
│   │   ├── qr-code-3d.tsx            # 3D QR visualization
│   │   ├── layout/
│   │   │   ├── header.tsx            # Navigation header
│   │   │   ├── sidebar-nav.tsx       # Sidebar navigation
│   │   │   ├── loading-screen.tsx    # Loading animation screen
│   │   │   └── PageHero.tsx          # Page header component
│   │   └── ui/                       # ShadCN UI components
│   │       ├── accordion.tsx
│   │       ├── alert-dialog.tsx
│   │       ├── alert.tsx
│   │       ├── avatar.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── carousel.tsx
│   │       ├── checkbox.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── form.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── progress.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       ├── toast.tsx
│   │       └── toaster.tsx
│   ├── hooks/
│   │   ├── use-auth.ts               # Auth context hook
│   │   ├── use-mobile.tsx            # Mobile detection hook
│   │   └── use-toast.ts              # Toast notification hook
│   ├── lib/
│   │   ├── supabase.ts               # Server-side Supabase client
│   │   ├── supabase-client.ts        # Client-side Supabase client
│   │   ├── firebase.ts               # Firebase client (legacy)
│   │   ├── compress-image.ts         # Image compression utility
│   │   ├── types.ts                  # TypeScript type definitions
│   │   ├── utils.ts                  # Utility functions
│   │   ├── placeholder-images.ts     # Placeholder image data
│   │   ├── placeholder-images.json   # Placeholder image JSON
│   │   └── firebase-admin.ts         # Firebase admin SDK (legacy)
│   └── ai/                           # AI/ML features (optional)
│       ├── dev.ts
│       ├── genkit.ts
│       └── flows/
│           └── suggest-profile-updates-from-qr-scan.ts
├── db/
│   └── migrations/
│       ├── 001_create_drivers_table.sql
│       ├── 002_create_scan_logs_table.sql
│       └── 003_add_entry_exit_to_scan_logs.sql
├── public/
│   └── site.webmanifest              # PWA manifest
├── scripts/
│   ├── e2e-register.js               # E2E testing script
│   └── test-supabase-connection.js   # Connection test script
├── docs/
│   └── blueprint.md                  # System blueprint documentation
├── .env.local                        # Environment variables (local)
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore rules
├── next.config.ts                    # Next.js configuration
├── tsconfig.json                     # TypeScript configuration
├── tailwind.config.ts                # Tailwind CSS configuration
├── postcss.config.mjs                # PostCSS configuration
├── package.json                      # Project dependencies
├── package-lock.json                 # Dependency lock file
├── vercel.json                       # Vercel deployment config
├── firestore.rules                   # Firestore security rules
├── storage.rules                     # Storage security rules
├── cors.json                         # CORS configuration
├── apphosting.yaml                   # App Hosting config
├── LICENSE                           # MIT License
├── README.md                         # This documentation
└── README_SUPABASE.md                # Supabase setup guide
```

---

## Components Documentation

### Core Components

#### 1. **AuthProvider** (`src/components/auth-provider.tsx`)

Provides authentication context to the entire application.

**Purpose**: Manages user authentication state globally

**Props**:

```typescript
children: React.ReactNode;
```

**Context Value**:

```typescript
{
  session: Session | null;
  loading: boolean;
}
```

**Usage**:

```typescript
import { useAuth } from '@/hooks/use-auth';

export function MyComponent() {
  const { session, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!session) return <LoginPage />;

  return <Dashboard />;
}
```

**Key Features**:

- Real-time session state management
- Automatic redirect to login if not authenticated
- Loading state during authentication check
- Global auth context with React Context API

---

#### 2. **QRCodeScanner** (`src/components/qr-code-scanner.tsx`)

Enables users to scan QR codes using device camera.

**Props**:

```typescript
onScanSuccess: (decodedText: string) => void;
onScanError?: (error: string) => void;
```

**Usage**:

```typescript
<QRCodeScanner
  onScanSuccess={(driverId) => handleVerification(driverId)}
  onScanError={(error) => toast({ description: error })}
/>
```

**Features**:

- Real-time camera feed
- Automatic QR code detection
- Mobile and desktop support
- Error handling for camera permissions

---

#### 3. **QRCode3D** (`src/components/qr-code-3d.tsx`)

Animated 3D QR code visualization for landing page.

**Props**: None (uses internal styling)

**Animations**:

- Perspective transformation
- Rotating circles
- Animated scanning lines
- Gradient color transitions

**Usage**:

```typescript
import { QRCode3D } from '@/components/qr-code-3d';

export default function LandingPage() {
  return <QRCode3D />;
}
```

---

#### 4. **Sidebar Navigation** (`src/components/layout/sidebar-nav.tsx`)

Main navigation sidebar for protected routes.

**Links**:

- Dashboard
- Register Driver
- Drivers List
- Scan QR Code
- View Logs
- Logout

---

#### 5. **Header** (`src/components/layout/header.tsx`)

Top navigation header with logo and user menu.

---

### UI Components

All UI components are from ShadCN UI and follow Radix UI primitives for accessibility:

- **Button**: Interactive buttons with variants
- **Card**: Container component for content sections
- **Input**: Text input field
- **Form**: Form wrapper with field components
- **Dialog**: Modal dialogs
- **Select**: Dropdown selection
- **Table**: Data table display
- **Badge**: Label/tag component
- **Avatar**: User profile picture
- **Progress**: Progress indicators
- **Alert**: Alert messages
- **Toast**: Toast notifications

---

## API Endpoints Documentation

### Authentication Endpoints

#### Login

- **Endpoint**: POST `/api/auth/login` (via Supabase)
- **Method**: POST (handled by Supabase client)
- **Request Body**:

```json
{
  "email": "admin@example.com",
  "password": "securepassword"
}
```

- **Response**:

```json
{
  "session": {
    "user": { "id": "...", "email": "..." },
    "access_token": "..."
  }
}
```

#### Logout

- **Endpoint**: Supabase session sign out
- **Method**: Client-side via `supabaseClient.auth.signOut()`
- **Response**: Redirects to login page

---

### Driver Endpoints

#### Register Driver

- **Endpoint**: POST `/api/register-driver`
- **Authentication**: Required (via session)
- **Content-Type**: multipart/form-data
- **Request Body**:

```
fullName: string
nin: string
phoneNumber: string
email: string
address: string
vehicleRegistrationNumber: string
vehicleType: string
vehicleColor: string
vehicleModel: string
passportPhoto: File (max 2MB, automatically compressed)
```

- **Response (Success)**:

```json
{
  "driverId": "uuid-string"
}
```

- **Response (Error)**:

```json
{
  "error": "Error message describing the issue"
}
```

- **Status Codes**:
  - 201: Driver registered successfully
  - 400: Validation error
  - 409: Vehicle already registered
  - 413: File too large
  - 500: Server error

**Flow**:

1. Validate all required fields
2. Check vehicle registration uniqueness
3. Compress passport photo
4. Upload photo to Supabase Storage
5. Generate QR code containing driver ID
6. Upload QR code to Storage
7. Insert driver record to database
8. Return driver ID

---

#### Get Driver by ID

- **Endpoint**: GET `/api/drivers/[id]`
- **Method**: GET
- **URL Parameters**:
  - `id`: UUID of driver
- **Response (Success)**:

```json
{
  "id": "uuid-string",
  "full_name": "John Doe",
  "nin": "12345",
  "phone_number": "08012345678",
  "email": "john@example.com",
  "address": "123 Main St",
  "vehicle_registration_number": "ABC-123-XY",
  "vehicle_type": "Car",
  "vehicle_color": "White",
  "vehicle_model": "Toyota Camry",
  "passport_photo_url": "signed-url",
  "qr_code_url": "signed-url",
  "registration_date": "2024-04-21T10:30:00Z",
  "created_at": "2024-04-21T10:30:00Z"
}
```

- **Status Codes**:
  - 200: Driver found
  - 404: Driver not found
  - 500: Server error

---

#### Lookup Driver

- **Endpoint**: GET `/api/drivers/lookup?registration=ABC-123-XY`
- **Method**: GET
- **Query Parameters**:
  - `registration`: Vehicle registration number
- **Response**: Same as Get Driver by ID
- **Purpose**: Find driver by vehicle registration number

---

### Scan Endpoints

#### Log Scan

- **Endpoint**: POST `/api/scan`
- **Method**: POST
- **Request Body**:

```json
{
  "driverId": "uuid-string",
  "verifiedBy": "Security Officer Name",
  "entryExit": "Entry|Exit"
}
```

- **Response (Success)**:

```json
{
  "scanId": "uuid-string",
  "driverId": "uuid-string",
  "scannedAt": "2024-04-21T14:25:00Z"
}
```

- **Status Codes**:
  - 201: Scan logged successfully
  - 400: Invalid request
  - 500: Server error

---

#### Get Scan Logs

- **Endpoint**: GET `/api/scan-logs?startDate=&endDate=&driverId=`
- **Method**: GET
- **Query Parameters**:
  - `startDate`: Filter from date (optional)
  - `endDate`: Filter to date (optional)
  - `driverId`: Filter by driver (optional)
- **Response**:

```json
[
  {
    "id": "uuid-string",
    "driver_id": "uuid-string",
    "driver_name": "John Doe",
    "vehicle_registration_number": "ABC-123-XY",
    "scanned_at": "2024-04-21T14:25:00Z",
    "verified_by": "Officer Name",
    "status": "Verified",
    "entry_exit": "Entry",
    "created_at": "2024-04-21T14:25:00Z"
  }
]
```

- **Status Codes**:
  - 200: Logs retrieved
  - 500: Server error

---

### Dashboard Endpoint

#### Get Dashboard Statistics

- **Endpoint**: GET `/api/dashboard`
- **Method**: GET
- **Response**:

```json
{
  "totalDrivers": 150,
  "totalScans": 1250,
  "todayScans": 45,
  "recentScans": [
    {
      "driverId": "...",
      "driverName": "...",
      "vehicleRegistration": "...",
      "scannedAt": "...",
      "status": "Verified"
    }
  ],
  "statistics": {
    "entriesLastWeek": 450,
    "exitsLastWeek": 440
  }
}
```

---

## Authentication & Security

### Authentication Flow

```
┌──────────────┐
│   User       │
│   (Browser)  │
└──────┬───────┘
       │
       │ 1. Enter credentials
       v
┌──────────────────┐
│  Login Page      │
│  (/login)        │
└──────┬───────────┘
       │
       │ 2. Submit email/password
       v
┌──────────────────────────────────┐
│  Supabase Auth Service           │
│  (Email/Password Provider)       │
└──────┬───────────────────────────┘
       │
       │ 3. Validate credentials
       │ 4. Create session
       │ 5. Return JWT token
       v
┌──────────────────┐
│  Session Store   │
│  (Browser)       │
└──────┬───────────┘
       │
       │ 6. Store token
       v
┌──────────────────┐
│  Protected Pages │
│  (Dashboard,     │
│   etc.)          │
└──────────────────┘
```

### Security Implementation

#### Session Management

- Sessions stored in browser as cookies
- Supabase automatically refreshes tokens
- Automatic logout on token expiration

#### Password Security

- Passwords hashed by Supabase
- TLS/SSL for all data transmission
- No passwords stored in frontend

#### API Route Protection

- All protected routes check session validity
- Service role key only used server-side
- Public key for client operations only

#### CORS Configuration

- Configured in `cors.json`
- Prevents unauthorized cross-origin requests
- Whitelist specific domains for production

#### File Upload Security

- File type validation on client
- File size limits (2MB for images)
- MIME type checking
- Virus scanning via Supabase

#### SQL Injection Prevention

- Supabase uses parameterized queries
- TypeScript types prevent invalid data

---

## File Upload & Storage

### Storage Structure

```
vehicleQrBucket/
├── passport/
│   ├── 1713608400000_john_doe.jpg
│   ├── 1713608401000_jane_smith.jpg
│   └── ...
└── QRcode/
    ├── 550e8400-e29b-41d4-a716-446655440000.png
    ├── 550e8400-e29b-41d4-a716-446655440001.png
    └── ...
```

### File Upload Process

1. **Client-side Validation**
   - Check file exists
   - Verify MIME type is image/\*
   - Check file size < 2MB

2. **Automatic Compression**
   - Resize to max 1200px
   - Convert to JPEG with optimized quality
   - Target < 1.5MB

3. **Server-side Upload**
   - Convert to Buffer
   - Upload to Supabase Storage
   - Create signed URL (10-year expiration)
   - Store URL in database

### Image Compression Utility

Located at `src/lib/compress-image.ts`

```typescript
async function compressImage(
  file: File,
  maxSizeInMB: number = 1.5,
): Promise<File>;
```

**Features**:

- Automatic image quality reduction
- Dimension optimization
- JPEG conversion
- Base64 to Blob conversion
- Preserves filename

---

## QR Code Generation

### QR Code Workflow

```
Driver Registration
        │
        v
Generate UUID (driverId)
        │
        v
Create QR Code Data URL
(using driverId as content)
        │
        v
Convert Base64 to Buffer
        │
        v
Upload to Storage
(path: QRcode/[driverId].png)
        │
        v
Create Signed URL
        │
        v
Store in Database
(qr_code_url field)
```

### QR Code Specifications

- **Library**: qrcode v1.5.3
- **Format**: PNG
- **Size**: 400x400 pixels
- **Content**: Driver UUID (unique identifier)
- **Margin**: 2px border
- **Error Correction**: Automatic (default)
- **Max Capacity**: ~4296 alphanumeric characters

### QR Code Usage

**Generate QR Code** (in registration API):

```typescript
import QRCode from "qrcode";

const qrCodeDataURL = await QRCode.toDataURL(driverId, {
  width: 400,
  margin: 2,
});
```

**Scan QR Code** (in scanner page):

```typescript
import { Html5QrcodeScanner } from "html5-qrcode";

const scanner = new Html5QrcodeScanner(
  "qr-reader",
  { fps: 10, qrbox: { width: 250, height: 250 } },
  false,
);

scanner.render(onScanSuccess, onScanFailure);
```

---

## UI Components & Styling

### Tailwind CSS Configuration

Located at `tailwind.config.ts`

**Key Settings**:

- Dark mode support
- Extended color palette
- Animation definitions
- Custom font configurations

### ShadCN UI Integration

All UI components use ShadCN UI which provides:

- Radix UI primitives (accessibility)
- Tailwind CSS styling
- React hooks for logic
- TypeScript support
- Unstyled, customizable components

### Custom Styling

**Global Styles** (`src/app/globals.css`):

- Root CSS variables
- Typography defaults
- Utility classes

**Component Styles**:

- Tailwind utility classes
- CSS modules (optional)
- Inline Tailwind classNames

### Responsive Design

```typescript
// Mobile-first approach
<div className="
  grid
  grid-cols-1           /* Mobile: 1 column */
  md:grid-cols-2        /* Tablet: 2 columns */
  lg:grid-cols-3        /* Desktop: 3 columns */
  gap-4
">
```

### Animation Framework

**Framer Motion Integration**:

```typescript
import { motion } from 'framer-motion';

export function AnimatedComponent() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      Content
    </motion.div>
  );
}
```

---

## Form Management & Validation

### React Hook Form Setup

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Define schema
const schema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  // ...
});

type FormData = z.infer<typeof schema>;

// Use in component
const form = useForm<FormData>({
  resolver: zodResolver(schema),
  defaultValues: {},
});

const onSubmit = async (data: FormData) => {
  // Submit to API
};
```

### Zod Validation Schemas

**Driver Registration Schema** (in `register-driver/page.tsx`):

```typescript
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const driverSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters."),
  nin: z.string().min(5, "A valid ID number is required."),
  passportPhoto: z
    .instanceof(File)
    .refine((file) => file.size > 0, "Passport photo is required.")
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      `Photo must be less than 2MB.`,
    ),
  phoneNumber: z.string().min(10, "A valid phone number is required."),
  email: z.string().email("Invalid email address."),
  address: z.string().min(10, "Address is required."),
  vehicleRegistrationNumber: z.string().min(3, "Required."),
  vehicleType: z.string().min(3, "Vehicle type is required."),
  vehicleColor: z.string().min(3, "Vehicle color is required."),
  vehicleModel: z.string().min(3, "Vehicle brand/model is required."),
});
```

### Form Error Handling

```typescript
{form.formState.errors.fullName && (
  <p className="text-sm text-red-500">
    {form.formState.errors.fullName.message}
  </p>
)}
```

---

## Error Handling

### Error Types

#### Validation Errors

- Form field validation fails
- API request validation errors
- Schema validation failures

#### Authentication Errors

- Invalid credentials
- Session expired
- Unauthorized access

#### Server Errors

- Database connection failures
- Supabase service issues
- API route errors
- File upload failures

#### Client Errors

- Network timeouts
- Camera permission denied
- File read errors

### Error Handling Patterns

```typescript
// Try-catch with toast notifications
try {
  const response = await fetch("/api/endpoint", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const { error } = await response.json();
    throw new Error(error);
  }

  const data = await response.json();
  toast({ description: "Success!" });
} catch (error: any) {
  toast({
    variant: "destructive",
    title: "Error",
    description: error.message,
  });
}
```

### Server-Side Error Handling

```typescript
export async function POST(req: NextRequest) {
  try {
    // Process request
    return NextResponse.json(data, { status: 200 });
  } catch (err: any) {
    console.error("Error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 },
    );
  }
}
```

---

## Deployment Guide

### Vercel Deployment

#### Prerequisites

- GitHub account with repository pushed
- Vercel account

#### Step-by-Step Deployment

1. **Create Vercel Project**
   - Go to https://vercel.com/new
   - Select "Import Git Repository"
   - Choose your GitHub repo

2. **Configure Environment Variables**
   - Project Settings → Environment Variables
   - Add all 7 variables from `.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `SUPABASE_BUCKET`
     - `SUPABASE_PASSPORT_FOLDER`
     - `SUPABASE_QR_FOLDER`

3. **Deploy**
   - Click "Deploy"
   - Wait for build completion (3-5 minutes)
   - Get production URL

#### Vercel Configuration (`vercel.json`)

```json
{
  "functions": {
    "src/app/api/**": {
      "maxDuration": 30,
      "memory": 1024
    }
  },
  "buildCommand": "next build"
}
```

**Settings**:

- `maxDuration`: 30 seconds per API request
- `memory`: 1024MB per function

#### Common Issues

**Build Fails**:

- Check environment variables are all set
- Ensure TypeScript has no errors: `npm run typecheck`
- Clear build cache in Vercel dashboard

**Large File Upload Fails**:

- Increase function timeout/memory in `vercel.json`
- Reduce image size or improve compression
- Check Vercel plan supports 5MB+ payloads

**Image Not Loading**:

- Verify Supabase domain in `next.config.ts`
- Check storage bucket permissions
- Ensure signed URLs haven't expired

---

## Development Workflow

### Starting Development

```bash
# 1. Navigate to project
cd Uni.VehicleQR

# 2. Install dependencies (first time only)
npm install

# 3. Create .env.local with your keys

# 4. Start dev server
npm run dev

# 5. Open browser to http://localhost:9002
```

### Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm build

# Start production server
npm start

# Check for TypeScript errors
npm run typecheck

# Run linter
npm run lint

# Format code (if Prettier configured)
npm run format
```

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/driver-registration

# Make changes and commit
git add .
git commit -m "feat: add driver registration form"

# Push to GitHub
git push origin feature/driver-registration

# Create Pull Request on GitHub
```

### Code Style

- **Language**: TypeScript (strict mode)
- **Formatting**: 2-space indentation
- **Component Structure**: Functional components with hooks
- **Naming**: camelCase for variables/functions, PascalCase for components
- **Comments**: JSDoc for public functions

---

## Troubleshooting

### Common Issues & Solutions

#### 1. **Port 9002 Already in Use**

**Problem**: `Error: listen EADDRINUSE: address already in use :::9002`

**Solution**:

```bash
# Find process using port
netstat -ano | findstr :9002

# Kill process by PID
taskkill /PID [PID] /F

# Or use different port
npm run dev -- -p 3000
```

#### 2. **Supabase Connection Error**

**Problem**: `Missing Supabase environment variables`

**Solution**:

- Verify `.env.local` has all 7 variables
- Check values don't have extra spaces
- Restart dev server after changing `.env.local`

#### 3. **QR Code Not Displaying**

**Problem**: Image loads but shows as broken

**Solution**:

- Verify Supabase domain in `next.config.ts`
- Check storage bucket is public
- Ensure signed URL hasn't expired
- Clear browser cache

#### 4. **File Upload Fails (413 Error)**

**Problem**: "Payload Too Large"

**Solution**:

- Check image compression is working
- Max file size is 2MB (set in schema)
- Vercel plan supports file uploads
- Update `vercel.json` with higher memory

#### 5. **Login Not Working**

**Problem**: Email/password authentication fails

**Solution**:

- Verify user exists in Supabase Auth
- Check email/password are correct
- Ensure Authentication is enabled in Supabase
- Check NEXT_PUBLIC_SUPABASE_URL and ANON_KEY

#### 6. **Scanner Not Opening Camera**

**Problem**: "Camera permission denied" or blank scanner

**Solution**:

- Grant camera permission when prompted
- Use HTTPS (required by browsers)
- Check browser supports getUserMedia
- Try different browser

#### 7. **Dashboard Shows No Data**

**Problem**: Drivers/logs not appearing

**Solution**:

- Register a test driver first
- Check Supabase query logs for errors
- Verify database tables exist
- Check user session is valid

---

## Performance Optimization

### Image Optimization

- Automatic compression to 2MB max
- Resize to 1200px width max
- JPEG compression with quality optimization
- Lazy loading via Next.js Image component

### Database Optimization

- Indexes on frequently queried columns
- Pagination for large result sets
- Denormalized scan logs for faster queries

### Frontend Optimization

- Code splitting with Next.js
- Dynamic imports for heavy components
- CSS-in-JS optimization via Tailwind
- Minification in production builds

### Caching Strategy

- Browser caching for static assets
- Supabase caching headers
- Next.js automatic static optimization

---

## Testing & Quality Assurance

### Manual Testing Checklist

- [ ] User can login with correct credentials
- [ ] User cannot login with wrong password
- [ ] Driver registration form validates all fields
- [ ] Large images are automatically compressed
- [ ] QR code generates and displays correctly
- [ ] QR code can be scanned successfully
- [ ] Scan log records entry/exit correctly
- [ ] Dashboard shows accurate statistics
- [ ] Responsive design works on mobile
- [ ] Error messages are clear and helpful

### Testing Scripts

Located in `scripts/`:

- `test-supabase-connection.js` - Verify Supabase connectivity
- `e2e-register.js` - End-to-end registration test

```bash
# Run Supabase connection test
node scripts/test-supabase-connection.js

# Run E2E registration test
node scripts/e2e-register.js
```

---

## Contributing Guidelines

### How to Contribute

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/your-feature`
3. **Make changes**: Follow code style guidelines
4. **Commit with clear messages**: `git commit -m "feat: description"`
5. **Push to branch**: `git push origin feature/your-feature`
6. **Create Pull Request**: Describe changes and why

### Code Review Process

- All PRs require review
- Run `npm run typecheck` before submitting
- Ensure no linting errors: `npm run lint`
- Add comments for complex logic

### Issue Reporting

When reporting bugs:

1. Provide clear description
2. Steps to reproduce
3. Expected vs actual behavior
4. Screenshots/videos if applicable
5. Environment details (OS, browser, Node version)

---

## License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

### MIT License Summary

- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Private use
- ❌ Liability
- ❌ Warranty

---

## Additional Resources

### Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [ShadCN UI](https://ui.shadcn.com)

### External APIs & Services

- [Supabase](https://supabase.com)
- [Vercel](https://vercel.com)
- [GitHub](https://github.com)

### Support & Community

- GitHub Issues: Report bugs
- Discussions: Ask questions
- Email: Submit feature requests

---

## Quick Reference

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[ANON_KEY]
SUPABASE_URL=https://[PROJECT_ID].supabase.co
SUPABASE_SERVICE_ROLE_KEY=[SERVICE_ROLE_KEY]
SUPABASE_BUCKET=vehicleQrBucket
SUPABASE_PASSPORT_FOLDER=passport
SUPABASE_QR_FOLDER=QRcode
```

### Key Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server
npm run build      # Build for production
npm run typecheck  # Check TypeScript errors
npm run lint       # Run linter
npm start          # Start production server
```

### Database Schema

```sql
-- Drivers table (1 record = 1 registered vehicle)
-- Columns: id, full_name, nin, phone_number, email, address,
--          vehicle_registration_number (UNIQUE), vehicle_type,
--          vehicle_color, vehicle_model, passport_photo_url,
--          qr_code_url, registration_date, created_at

-- Scan logs table (records each QR scan)
-- Columns: id, driver_id (FK), driver_name,
--          vehicle_registration_number, scanned_at, verified_by,
--          status, entry_exit, created_at
```

### API Quick Reference

- `POST /api/register-driver` - Register new driver
- `GET /api/drivers/[id]` - Get driver details
- `GET /api/drivers/lookup?registration=ABC-123` - Find by plate
- `POST /api/scan` - Log a scan
- `GET /api/scan-logs` - Get scan history
- `GET /api/dashboard` - Get statistics

---

## Changelog

### Version 0.1.0 (Current)

- Initial release
- Supabase migration from Firebase
- QR code generation and scanning
- Driver registration and management
- Scan logging and auditing
- Dashboard with statistics
- Image compression for uploads
- 3D QR code landing page visualization
- Enhanced responsive UI

---

**Last Updated**: April 21, 2026

**Project Repository**: https://github.com/Quantum-techlab/Uni.VehicleQR

**Maintainer**: Uni.VehicleQR Development Team
