"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabaseClient } from "@/lib/supabase-client";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertTriangle, Shield, Users } from "lucide-react";
import { Icons } from "@/components/icons";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<"admin" | "officer">("admin");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setLoginError("");

    try {
      console.log(`[Login] Attempting ${activeTab} sign in with:`, data.email);

      const { data: authData, error } =
        await supabaseClient.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });

      if (error) {
        throw error;
      }

      console.log("[Login] Sign in successful:", authData.user?.email);

      // Check if user is officer or admin
      if (activeTab === "officer") {
        // Verify user is an officer
        const response = await fetch(`/api/officers/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.email }),
        });

        if (!response.ok) {
          await supabaseClient.auth.signOut();
          setLoginError(
            "This account is not authorized as an officer. Please check your credentials.",
          );
          setLoading(false);
          return;
        }

        toast({
          title: "Login Successful",
          description: "Redirecting to scanning dashboard...",
        });

        setTimeout(() => {
          console.log("[Login] Navigating to officer scan");
          router.push("/officer/scan");
        }, 500);
      } else {
        // Admin login
        toast({
          title: "Login Successful",
          description: "Redirecting to admin dashboard...",
        });

        setTimeout(() => {
          console.log("[Login] Navigating to admin dashboard");
          router.push("/dashboard");
        }, 500);
      }
    } catch (error: any) {
      console.error("[Login] Error:", error.message || error);
      const errorMessage =
        error.message === "Invalid login credentials"
          ? "Invalid email or password"
          : error.message || "An unknown error occurred.";

      setLoginError(errorMessage);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: errorMessage,
      });
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-maroon-light to-white p-4">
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
            <CardTitle className="text-2xl font-headline">Sign In</CardTitle>
            <CardDescription>
              Select your role and enter credentials
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value as "admin" | "officer");
                setLoginError("");
                form.reset();
              }}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="admin" className="gap-2">
                  <Shield className="h-4 w-4" />
                  <span className="hidden sm:inline">Admin</span>
                </TabsTrigger>
                <TabsTrigger value="officer" className="gap-2">
                  <Users className="h-4 w-4" />
                  <span className="hidden sm:inline">Officer</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="admin" className="space-y-4">
                <div className="text-sm text-muted-foreground mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="font-medium text-blue-900">Admin Portal</p>
                  <p className="text-sm">
                    Access to driver registration, analytics, and system
                    management
                  </p>
                </div>

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    {loginError && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{loginError}</AlertDescription>
                      </Alert>
                    )}

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="admin@unilorin.edu.ng"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign In as Admin
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="officer" className="space-y-4">
                <div className="text-sm text-muted-foreground mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="font-medium text-green-900">Officer Portal</p>
                  <p className="text-sm">
                    QR code scanning and scan history tracking
                  </p>
                </div>

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    {loginError && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{loginError}</AlertDescription>
                      </Alert>
                    )}

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="officer@unilorin.edu.ng"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign In as Officer
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">
                Don't have an account?{" "}
                <span className="text-muted-foreground">
                  Contact your administrator
                </span>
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
