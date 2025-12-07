"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Phone,
  Home,
  Ticket,
  Car,
  Palette,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

type Driver = {
  id: string;
  full_name: string;
  nin: string;
  phone_number: string;
  email: string;
  address: string;
  vehicle_registration_number: string;
  vehicle_type: string;
  vehicle_color: string;
  vehicle_model: string;
  passport_photo_url: string;
  qr_code_url: string;
  registration_date: string;
};

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-5 w-5 flex-shrink-0 text-muted-foreground mt-1" />
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-base font-semibold">{value}</p>
      </div>
    </div>
  );
}

function QRCodeDisplay({ driver }: { driver: Driver }) {
  const downloadQRCodeAsPDF = async () => {
    const qrElement = document.getElementById("qr-code-pdf");
    if (qrElement) {
      const canvas = await html2canvas(qrElement, { scale: 3 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;
      pdf.addImage(
        imgData,
        "PNG",
        imgX,
        imgY,
        imgWidth * ratio,
        imgHeight * ratio
      );
      pdf.save(`QRCode-${driver.vehicle_registration_number}.pdf`);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vehicle QR Code</CardTitle>
        <CardDescription>
          Print and attach this QR code to the vehicle.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div id="qr-code-pdf" className="bg-white p-6 rounded-lg text-center">
          <h3 className="text-xl font-bold text-black">{driver.full_name}</h3>
          <p className="text-gray-600 mb-2">{driver.vehicle_model}</p>
          <div className="bg-gray-800 text-white font-mono text-2xl p-2 rounded-md inline-block mb-4">
            {driver.vehicle_registration_number}
          </div>
          <Image
            src={driver.qr_code_url}
            alt="QR Code"
            width={250}
            height={250}
            className="mx-auto"
          />
        </div>
        <Button onClick={downloadQRCodeAsPDF} className="w-full max-w-xs">
          <Download className="mr-2 h-4 w-4" />
          Download as PDF
        </Button>
      </CardContent>
    </Card>
  );
}

export default function DriverDetailPage() {
  const params = useParams();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDriver() {
      try {
        const response = await fetch(`/api/drivers/${params.id}`);
        if (!response.ok) {
          setDriver(null);
          return;
        }
        const data = await response.json();
        setDriver(data);
      } catch (error) {
        console.error("Error fetching driver:", error);
        setDriver(null);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchDriver();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!driver) {
    notFound();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="flex flex-col items-center text-center sm:flex-row sm:text-left">
            <Avatar className="h-24 w-24 mb-4 sm:mb-0 sm:mr-6">
              <AvatarImage
                src={driver.passport_photo_url}
                alt={driver.full_name}
              />
              <AvatarFallback>{driver.full_name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl font-headline">
                {driver.full_name}
              </CardTitle>
              <CardDescription>
                Registered on{" "}
                {format(new Date(driver.registration_date), "do MMMM, yyyy")}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <DetailItem
                  icon={Ticket}
                  label="NIN / ID Number"
                  value={driver.nin}
                />
                <DetailItem
                  icon={Phone}
                  label="Phone Number"
                  value={driver.phone_number}
                />
                <DetailItem
                  icon={Mail}
                  label="Email Address"
                  value={driver.email}
                />
                <DetailItem
                  icon={Home}
                  label="Residential Address"
                  value={driver.address}
                />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">
                Vehicle Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <DetailItem
                  icon={Car}
                  label="Vehicle Registration No."
                  value={driver.vehicle_registration_number}
                />
                <DetailItem
                  icon={Car}
                  label="Vehicle Brand/Model"
                  value={driver.vehicle_model}
                />
                <DetailItem
                  icon={Palette}
                  label="Vehicle Color"
                  value={driver.vehicle_color}
                />
                <DetailItem
                  icon={User}
                  label="Vehicle Type"
                  value={driver.vehicle_type}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <QRCodeDisplay driver={driver} />
      </div>
    </div>
  );
}
