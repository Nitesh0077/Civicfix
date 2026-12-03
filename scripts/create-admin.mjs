import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import readline from "readline";

// Read .env.local
const envFile = fs.readFileSync(".env.local", "utf8");
const env = {};
envFile.split("\n").forEach((line) => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1].trim()] = match[2].trim();
  }
});

const supabaseUrl = env["NEXT_PUBLIC_SUPABASE_URL"];
const serviceRoleKey = env["SUPABASE_SERVICE_ROLE_KEY"];

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function promptText(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function promptHiddenPassword(question) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      console.error("Interactive TTY required when ADMIN_PASSWORD is not supplied via environment.");
      process.exit(1);
    }

    process.stdout.write(question);
    let value = "";
    const onData = (chunk) => {
      const char = chunk.toString("utf8");
      if (char === "\r" || char === "\n" || char === "\u0004") {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(value);
      } else if (char === "\u0003") {
        process.stdin.setRawMode(false);
        process.exit(130);
      } else if (char === "\u007f" || char === "\b") {
        if (value.length > 0) {
          value = value.slice(0, -1);
        }
      } else {
        value += char;
      }
    };

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", onData);
  });
}

async function resolveAdminInputs() {
  const emailArg = process.argv[2] || process.env.ADMIN_EMAIL;
  const nameArg = process.argv[3] || process.env.ADMIN_NAME;
  const passwordEnv = process.env.ADMIN_PASSWORD;

  const email = emailArg || (await promptText("Admin Email: "));
  const name = nameArg || (await promptText("Admin Name (default: CivicFix Admin): ")) || "CivicFix Admin";
  const password = passwordEnv || (await promptHiddenPassword("Admin Password (min 8 chars, hidden): "));

  if (!email || !email.includes("@")) {
    console.error("Valid admin email is required.");
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error("Admin password must be at least 8 characters.");
    process.exit(1);
  }

  return { email: email.toLowerCase(), name, password };
}

async function main() {
  const { email, name, password } = await resolveAdminInputs();
  console.log(`Connecting to Supabase at ${supabaseUrl}...`);
  
  // 1. Check if user exists
  const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error("Failed to list users:", listError.message);
    process.exit(1);
  }

  let user = usersData.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (user) {
    console.log(`Found existing auth user ${user.id} (${user.email}). Updating password and confirming email...`);
    const { data: updated, error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        password: password,
        email_confirm: true,
        app_metadata: { role: "admin" },
        user_metadata: { name: name, role: "admin" },
      }
    );
    if (updateError) {
      console.error("Failed to update user:", updateError.message);
      process.exit(1);
    }
    user = updated.user;
    console.log("User password and metadata updated successfully.");
  } else {
    console.log(`User does not exist. Creating new user ${email}...`);
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      app_metadata: { role: "admin" },
      user_metadata: { name: name, role: "admin" },
    });
    if (createError) {
      console.error("Failed to create user:", createError.message);
      process.exit(1);
    }
    user = created.user;
    console.log(`User created with id: ${user.id}`);
  }

  // 2. Ensure profiles entry has role: "admin"
  console.log("Checking profiles table...");
  const { data: existingProfile, error: profileSelectError } = await supabase
    .from("profiles")
    .select("*")
    .or(`auth_user_id.eq.${user.id},email.eq.${email}`)
    .maybeSingle();

  if (profileSelectError) {
    console.warn("Could not query profiles:", profileSelectError.message);
  }

  if (existingProfile) {
    console.log(`Existing profile found (id: ${existingProfile.id}, current role: ${existingProfile.role}). Updating role to 'admin'...`);
    const { error: profileUpdateError } = await supabase
      .from("profiles")
      .update({
        auth_user_id: user.id,
        role: "admin",
        name: name,
        email: email,
      })
      .eq("id", existingProfile.id);

    if (profileUpdateError) {
      console.error("Failed to update profile role:", profileUpdateError.message);
      process.exit(1);
    }
    console.log("Profile role updated to 'admin'.");
  } else {
    console.log("No profile found. Inserting profile with role 'admin'...");
    const { error: profileInsertError } = await supabase
      .from("profiles")
      .insert({
        auth_user_id: user.id,
        email: email,
        name: name,
        role: "admin",
      });

    if (profileInsertError) {
      console.error("Failed to insert profile:", profileInsertError.message);
      process.exit(1);
    }
    console.log("Profile inserted with role 'admin'.");
  }

  console.log("\n==========================================");
  console.log("Admin account configured successfully!");
  console.log(`Email:    ${email}`);
  console.log(`Name:     ${name}`);
  console.log(`Password: [hidden]`);
  console.log(`Role:     admin`);
  console.log("==========================================");
}

main().catch((err) => {
  console.error("Error running script:", err);
  process.exit(1);
});

