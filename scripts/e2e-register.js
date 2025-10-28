const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

async function run() {
  try {
    const filePath = path.resolve(__dirname, "..", "test-passport.png");
    if (!fs.existsSync(filePath)) {
      console.error("test-passport.png not found in project root.");
      process.exit(2);
    }

    const form = new (require("form-data"))();
    form.append("fullName", "E2E Test User");
    form.append("nin", "99999999999");
    form.append("phoneNumber", "08000000000");
    form.append("email", "e2e@test.local");
    form.append("address", "1 Test St");
    form.append("vehicleRegistrationNumber", "UNI-E2E-TEST-1-" + Date.now());
    form.append("vehicleType", "Car");
    form.append("vehicleColor", "White");
    form.append("vehicleModel", "Model E2E");
    form.append("passportPhoto", fs.createReadStream(filePath), {
      filename: "test-passport.png",
      contentType: "image/png",
    });

    const fetch = require("node-fetch");
    const apiBase = process.env.API_URL || "http://localhost:9002";
    const res = await fetch(`${apiBase}/api/register-driver`, {
      method: "POST",
      body: form,
      headers: form.getHeaders(),
      timeout: 30000,
    });

    const text = await res.text();
    console.log("API status:", res.status);
    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      console.log("API response text:", text);
    }
    if (json && json.driverId) {
      console.log("Registration succeeded. driverId:", json.driverId);
    } else {
      console.error("Registration failed response:", json || text);
      process.exit(1);
    }

    // Query Supabase to confirm row exists
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error("Supabase env vars not set; skipping DB verification.");
      process.exit(0);
    }
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .eq("id", json.driverId)
      .limit(1);
    if (error) {
      console.error("Supabase query error:", error);
      process.exit(1);
    }
    if (!data || data.length === 0) {
      console.error("No driver row found with id", json.driverId);
      process.exit(1);
    }
    console.log("Supabase driver row found:", data[0]);
    process.exit(0);
  } catch (e) {
    console.error("E2E test error:", e);
    process.exit(1);
  }
}

run();
