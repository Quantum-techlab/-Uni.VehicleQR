"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "@/lib/supabase-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Icons } from "@/components/icons";
import Link from "next/link";

export default function OfficerPage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();

      // If already logged in, check if officer and redirect to scan
      if (session) {
        const response = await fetch("/api/officers/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: session.user.email }),
        });

        if (response.ok) {
          router.push("/officer/scan");
        }
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 to-white p-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-primary"
        >
          <Icons.Logo className="h-10 w-10" />
          <span className="text-xl font-bold">UniIlorin VehiclePass</span>
        </Link>

        <Card className="shadow-lg">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-2xl font-headline">
              Officer Portal
            </CardTitle>
            <CardDescription>Access the scanning dashboard</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-900">
                  <strong>Unified Login:</strong> Officers now use the same
                  login system as admins.
                </p>
              </div>

              <div className="text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  Please proceed to the login page to access the officer
                  scanning portal.
                </p>
                <Button
                  asChild
                  size="lg"
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Link href="/login">
                    Go to Login
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-center text-xs text-muted-foreground">
                Select "Officer" tab on the login page to access scanning
                features
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-xs text-muted-foreground">
          <p>University of Ilorin • Campus Security System</p>
        </div>
      </div>
    </div>
  );
}
