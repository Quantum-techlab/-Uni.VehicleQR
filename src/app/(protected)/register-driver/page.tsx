"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { compressImage } from "@/lib/compress-image";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const driverSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters."),
  nin: z.string().min(5, "A valid ID number is required."),
  passportPhoto: z
    .instanceof(File)
    .refine((file) => file.size > 0, "Passport photo is required.")
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      `Photo must be less than 2MB. Current size: ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(1)}MB`,
    ),
  phoneNumber: z.string().min(10, "A valid phone number is required."),
  email: z.string().email("Invalid email address."),
  address: z.string().min(10, "Address is required."),
  vehicleRegistrationNumber: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine(
      (val) => /^[A-Z]{3}-\d{3}[A-Z]{2}$/.test(val),
      {
        message:
          "Vehicle registration number must use FRSC format ABC-123DE.",
      },
    ),
  vehicleType: z.string().min(1, "Vehicle type is required."),
  vehicleBrand: z.string().min(1, "Vehicle brand is required."),
  vehicleModel: z.string().min(1, "Vehicle model is required."),
  vehicleColor: z.string().min(3, "Vehicle color is required."),
});

type DriverFormValues = z.infer<typeof driverSchema>;

export default function RegisterDriverPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const vehicleTypeOptions = [
    "Korope",
    "Mini Bus",
    "Bus",
    "Van",
    "Car",
    "Truck",
    "Motorcycle",
    "Tricycle",
  ];

  const brandModelMap: Record<string, string[]> = {
    Toyota: ["Corolla", "Camry", "Rav4", "Hilux"],
    Honda: ["Civic", "Accord", "CR-V"],
    Ford: ["Focus", "Fiesta", "Transit"],
    Mercedes: ["C-Class", "E-Class", "Sprinter"],
    BMW: ["3 Series", "5 Series"],
    Korope: ["Korope Model A", "Korope Model B"],
    Other: ["Other Model"],
  };

  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      fullName: "",
      nin: "",
      phoneNumber: "",
      email: "",
      address: "",
      vehicleRegistrationNumber: "",
      vehicleType: "",
      vehicleBrand: "",
      vehicleModel: "",
      vehicleColor: "",
    },
  });

  const onSubmit = async (values: DriverFormValues) => {
    setLoading(true);
    setProgress(50); // Indeterminate progress

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      const response = await fetch("/api/register-driver", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "An unknown error occurred.");
      }

      setProgress(100);
      toast({
        title: "Registration Successful",
        description: "Driver and vehicle have been registered.",
      });
      router.push(`/drivers/${result.driverId}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message,
      });
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Register New Driver</CardTitle>
        <CardDescription>
          Fill in the details below to register a new driver and their vehicle.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Driver Information</h3>
              <p className="text-sm text-muted-foreground">
                Basic details for driver identification.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="space-y-8">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Driver's Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NIN or any Valid ID</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="National Identity Number, Staff ID, etc."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="passportPhoto"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Passport Photograph</FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                const compressed = await compressImage(file);
                                onChange(compressed);
                                if (compressed.size < file.size) {
                                  toast({
                                    description: `Image compressed from ${(file.size / 1024 / 1024).toFixed(2)}MB to ${(compressed.size / 1024 / 1024).toFixed(2)}MB`,
                                  });
                                }
                              } catch (error) {
                                toast({
                                  variant: "destructive",
                                  title: "Compression failed",
                                  description:
                                    "Could not compress image. Please try a different file.",
                                });
                              }
                            }
                          }}
                          {...rest}
                        />
                      </FormControl>
                      <FormDescription>
                        Upload a clear passport-style photo of the driver. Max
                        2MB (automatically compressed).
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="08012345678" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="driver@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Residential Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="123, University Road, Ilorin"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="space-y-8">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Vehicle Information</h3>
                  <p className="text-sm text-muted-foreground">
                    Details used to generate and label the QR.
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="vehicleRegistrationNumber"
                  render={({ field }) => {
                    const formatPlate = (raw: string) => {
                      const normalized = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
                      let out = "";
                      // first three letters
                      const part1 = normalized.slice(0, 3).replace(/[^A-Z]/g, "");
                      out += part1;
                      if (normalized.length > 3) {
                        out += "-";
                        const part2 = normalized.slice(3, 6).replace(/[^0-9]/g, "");
                        out += part2;
                      }
                      if (normalized.length > 6) {
                        const part3 = normalized.slice(6, 8).replace(/[^A-Z]/g, "");
                        out += part3;
                      }
                      return out;
                    };

                    return (
                      <FormItem>
                        <FormLabel>Vehicle Registration Number</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="ABC-123DE"
                            value={field.value || ""}
                            onChange={(e) => {
                              const formatted = formatPlate(e.target.value);
                              field.onChange(formatted);
                            }}
                            maxLength={11}
                          />
                        </FormControl>
                        <FormDescription>
                          Format: <strong>ABC-123DE</strong>. Letters are
                          capitalised automatically and dashes are inserted.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="vehicleType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Type</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value || ""}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                          <SelectContent>
                            {vehicleTypeOptions.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="vehicleBrand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Brand</FormLabel>
                        <FormControl>
                          <Select
                            value={field.value || ""}
                            onValueChange={(v) => {
                              field.onChange(v);
                              // reset model when brand changes
                              form.setValue("vehicleModel", "");
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select brand" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(brandModelMap).map((brand) => (
                                <SelectItem key={brand} value={brand}>
                                  {brand}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vehicleModel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Model</FormLabel>
                        <FormControl>
                          <Select
                            value={field.value || ""}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select model" />
                            </SelectTrigger>
                            <SelectContent>
                              {(brandModelMap[form.getValues("vehicleBrand")] || ["Other"]).map(
                                (m) => (
                                  <SelectItem key={m} value={m}>
                                    {m}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="vehicleColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Color</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Red, Blue" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="vehicleModel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Brand/Model</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Toyota Corolla 2010"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex flex-col items-end gap-4">
              {loading && (
                <div className="w-full">
                  <Progress value={progress} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Registering... Please wait.
                  </p>
                </div>
              )}
              <Button type="submit" disabled={loading} size="lg">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  "Register Driver"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
