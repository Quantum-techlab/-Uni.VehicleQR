import { NextRequest, NextResponse } from "next/server";
import { uploadBufferToSupabase, supabase } from "@/lib/supabase";
import { randomUUID } from "crypto";
import QRCode from "qrcode";

/**
 * Converts a ReadableStream to a Buffer.
 */
async function streamToBuffer(
  readableStream: ReadableStream<Uint8Array>
): Promise<Buffer> {
  const chunks: Buffer[] = [];
  const reader = readableStream.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}

export async function POST(req: NextRequest) {
  try {
    console.log("[Registration] Starting driver registration...");

    const supabaseBucket = process.env.SUPABASE_BUCKET || "vehicleQrBucket";
    const passportFolder = process.env.SUPABASE_PASSPORT_FOLDER || "passport";
    const qrFolder = process.env.SUPABASE_QR_FOLDER || "QRcode";

    console.log("[Registration] Supabase config:", {
      bucket: supabaseBucket,
      passportFolder,
      qrFolder,
      hasUrl: !!process.env.SUPABASE_URL,
      hasKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    });

    const formData = await req.formData();

    const fullName = String(formData.get("fullName") || "");
    const nin = String(formData.get("nin") || "");
    const phoneNumber = String(formData.get("phoneNumber") || "");
    const email = String(formData.get("email") || "");
    const address = String(formData.get("address") || "");
    const vehicleRegistrationNumber = String(
      formData.get("vehicleRegistrationNumber") || ""
    );
    const vehicleType = String(formData.get("vehicleType") || "");
    const vehicleColor = String(formData.get("vehicleColor") || "");
    const vehicleBrand = String(formData.get("vehicleBrand") || "");
    const vehicleModel = String(formData.get("vehicleModel") || "");
    const passportPhoto = formData.get("passportPhoto") as File | null;

    // --- Validation ---
    const requiredFields = {
      fullName,
      nin,
      phoneNumber,
      email,
      address,
      vehicleRegistrationNumber,
      vehicleType,
      vehicleColor,
      vehicleModel,
    };
    for (const [key, value] of Object.entries(requiredFields)) {
      if (!value) {
        return NextResponse.json(
          { error: `Missing required field: ${key}.` },
          { status: 400 }
        );
      }
    }
    if (!passportPhoto) {
      return NextResponse.json(
        { error: "Passport photo is required." },
        { status: 400 }
      );
    }

    const normalizedVehicleRegistrationNumber = vehicleRegistrationNumber
      .trim()
      .toUpperCase();

    if (!/^[A-Z]{3}-\d{3}[A-Z]{2}$/.test(normalizedVehicleRegistrationNumber)) {
      return NextResponse.json(
        {
          error:
            "Vehicle registration number must follow FRSC format ABC-123DE.",
        },
        { status: 400 },
      );
    }

    // --- Uniqueness Check (Supabase) ---
    const { data: existingDrivers, error: existErr } = await supabase
      .from("drivers")
      .select("id")
      .eq("vehicle_registration_number", normalizedVehicleRegistrationNumber)
      .limit(1);
    if (existErr) throw existErr;
    if (existingDrivers && existingDrivers.length > 0) {
      return NextResponse.json(
        { error: "A vehicle with this registration number already exists." },
        { status: 409 }
      );
    }

    // --- Upload Passport Photo (Supabase Storage) ---
    console.log("[Registration] Uploading passport photo...");
    const passportPath = `${passportFolder}/${Date.now()}_${
      passportPhoto.name
    }`;
    const passportBuffer = Buffer.from(await passportPhoto.arrayBuffer());
    const passportPhotoUrl = await uploadBufferToSupabase(
      supabaseBucket,
      passportPath,
      passportBuffer,
      passportPhoto.type
    );
    console.log("[Registration] Passport photo uploaded:", passportPhotoUrl);

    // --- Create a deterministic driverId and use it for QR naming and DB id ---
    const driverId = randomUUID();

    // --- QR Code Generation and Upload ---
    const qrCodeDataURL = await QRCode.toDataURL(driverId, {
      width: 400,
      margin: 2,
    });
    const base64 = qrCodeDataURL.split(",")[1];
    const qrBytes = Buffer.from(base64, "base64");
    const qrPath = `${qrFolder}/${driverId}.png`;
    const qrCodeUrl = await uploadBufferToSupabase(
      supabaseBucket,
      qrPath,
      qrBytes,
      "image/png"
    );

    // --- Insert row into Supabase Postgres `drivers` table ---
    const vehicleModelCombined = `${vehicleBrand} ${vehicleModel}`.trim();
    const { error: insertErr } = await supabase.from("drivers").insert([
      {
        id: driverId,
        full_name: fullName,
        nin,
        phone_number: phoneNumber,
        email,
        address,
        vehicle_registration_number: normalizedVehicleRegistrationNumber,
        vehicle_type: vehicleType,
        vehicle_color: vehicleColor,
        vehicle_model: vehicleModelCombined,
        passport_photo_url: passportPhotoUrl,
        qr_code_url: qrCodeUrl,
        registration_date: new Date().toISOString(),
      },
    ]);
    if (insertErr) throw insertErr;

    return NextResponse.json({ driverId }, { status: 201 });
  } catch (err: any) {
    console.error("--- REGISTRATION API ERROR ---", err);
    // Ensure a JSON response is always sent on failure
    return NextResponse.json(
      {
        error:
          err.message ||
          "An internal server error occurred during registration.",
      },
      { status: 500 }
    );
  }
}
