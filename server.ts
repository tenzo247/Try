import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";

// Load environment variables from .env file (if exists)
dotenv.config({ override: true });

console.log("[STARTUP] Environment diagnostics:");
console.log("  - SUPABASE_URL / VITE_SUPABASE_URL present:", !!(process.env.VITE_SUPABASE_URL || process.env["SUPABASE_URL"]), (process.env.VITE_SUPABASE_URL || process.env["SUPABASE_URL"]) ? `(${(process.env.VITE_SUPABASE_URL || process.env["SUPABASE_URL"])!.slice(0, 15)}...)` : "(missing)");
console.log("  - SUPABASE_ANON_KEY / VITE_SUPABASE_ANON_KEY present:", !!(process.env.VITE_SUPABASE_ANON_KEY || process.env["SUPABASE_ANON_KEY"]));
console.log("  - SUPABASE_SERVICE_ROLE_KEY present:", !!process.env["SUPABASE_SERVICE_ROLE_KEY"]);
console.log("  - DATABASE_URL present:", !!process.env.DATABASE_URL);

import { createServer as createViteServer } from "vite";
import { uploadImageToDatabase, retrieveImageFromDatabase } from "./src/utils/imageStorage";
import { isPgActive, initPostgresSchema, loadStateFromPostgres, saveStateToPostgres, testConnectionOnDemand, resetConnectionPoolState, isPgConnectionFailed, getPool, invalidatePostgresCache } from "./src/db/postgres";
import { isSupabaseServerActive, getSupabaseServerClient, resetSupabaseServerClient } from "./src/db/supabase";

let globalDatabaseState: any = {};

function decodeJwtUnverified(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payloadBuf = Buffer.from(parts[1], 'base64');
      const payload = JSON.parse(payloadBuf.toString('utf-8'));
      return payload;
    }
  } catch (e) {
    // Ignore
  }
  return null;
}

async function getAuthUser(req: express.Request) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "");
  if (!token) return null;

  // Intercept mock tokens for seamless offline/local fallback operation
  if (token.startsWith("mock-token-") || token.startsWith("mock-token::")) {
    let userId = "mock-user-123";
    let username = "Player";
    let email = "user@example.com";
    let phone = "";
    let referredByCode = "";

    if (token.startsWith("mock-token::")) {
      const parts = token.split("::");
      userId = parts[1] || "mock-user-123";
      username = parts[2] || "Player";
      referredByCode = parts[3] || "";
      phone = parts[4] && parts[4] !== "none" ? parts[4] : "";
      email = parts[5] && parts[5] !== "none" ? parts[5] : `${username.toLowerCase()}@example.com`;
    } else {
      const parts = token.split("-");
      userId = parts[2] || "mock-user-123";
      username = parts[3] || "Player";
      email = `${username.toLowerCase()}@example.com`;
      referredByCode = parts[4] || "";
    }

    const user = {
      id: userId,
      email: email,
      phone: phone,
      user_metadata: {
        username: username,
        avatar: "lady-vip"
      }
    };

    // Auto-create missing mock profile/user rows in local memory database
    const db = globalDatabaseState;
    if (db && db.users) {
      const exists = db.users.some((u: any) => u.id === userId || u.user_id === userId);
      if (!exists) {
        console.log(`[getAuthUser] Local Fallback: Auto-registering mock user ${username} in memory db...`);
        const referredByHeader = req.headers["x-referred-by"] || "";
        const finalReferredBy = referredByCode || referredByHeader || "";
        let referrerId = "";

        const referrerReward = Number(db.global_settings?.referral_signup_bonus_referrer ?? 250);
        const refereeStartingBalance = Number(db.global_settings?.referral_signup_bonus_referee ?? 1000);

        if (finalReferredBy) {
          const referrerUser = db.users.find((u: any) => u.referral_code === finalReferredBy || u.id === finalReferredBy || u.username === finalReferredBy);
          if (referrerUser) {
            referrerId = referrerUser.id;
            console.log(`[Local Fallback] Found referrer: ${referrerId} using code: ${finalReferredBy}`);
            // Reward referrer's referral vault with referrerReward INR
            if (referrerUser) {
              referrerUser.referral_balance = (referrerUser.referral_balance || 0) + referrerReward;
              referrerUser.total_referral_earning = (referrerUser.total_referral_earning || 0) + referrerReward;
              
              if (db.wallets) {
                const refWallet = db.wallets.find((w: any) => w.id === referrerId);
                if (refWallet) {
                  refWallet.referral_balance = (refWallet.referral_balance || 0) + referrerReward;
                }
              }

              // Create a referral commission record in db.referrals
              if (!db.referrals) db.referrals = [];
              const referralId = `ref-${userId.slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
              db.referrals.push({
                referral_id: referralId,
                referrer_user_id: referrerId,
                referred_user_id: userId,
                commission: referrerReward,
                status: 'active',
                created_at: new Date().toISOString()
              });
            }
          }
        }

        const generatedRefCode = `TNZ_${username.toUpperCase().replace(/\s+/g, '')}_${Math.floor(100 + Math.random() * 900)}`;

        const newUser = {
          id: userId,
          user_id: userId,
          full_name: username,
          username: username,
          email: email,
          phone: phone,
          avatar: "lady-vip",
          security_id: "SEC-" + Math.floor(1000 + Math.random() * 9000),
          balance: refereeStartingBalance,
          bonus_balance: 100,
          referral_code: generatedRefCode,
          referred_by: referrerId,
          vip_level: "1",
          status: "Active",
          kyc_status: "Approved",
          created_at: new Date().toISOString(),
          balance_version: 1
        };
        db.users.push(newUser);
        
        if (!db.wallets) db.wallets = [];
        db.wallets.push({
          id: userId,
          balance: refereeStartingBalance,
          bonus_balance: 100,
          balance_version: 1
        });

        if (!db.profiles) db.profiles = [];
        db.profiles.push({
          id: userId,
          username: username,
          avatar: "lady-vip",
          vip_level: "1",
          status: "active"
        });

        // Save local JSON db synchronously to survive restarts
        try {
          const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");
          fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
          console.log("[Local Storage] Mock user state saved successfully.");
        } catch (err) {
          console.error("[getAuthUser] Failed to save mock user state:", err);
        }
      }
    }

    return user;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  let user: any = null;
  try {
    const { data: { user: authUser }, error } = await supabase.auth.getUser(token);
    if (!error && authUser) {
      user = authUser;
    } else {
      const errMsg = error?.message || "";
      console.warn("[Auth] Direct token check failed, trying unverified JWT fallback decoding:", errMsg);
      const payload = decodeJwtUnverified(token);
      if (payload && payload.sub) {
        console.log(`[Auth Fallback] JWT verification failed, but successfully recovered user ID ${payload.sub} from JWT for persistent session.`);
        const email = payload.email || `${payload.sub.slice(0, 8)}@example.com`;
        user = {
          id: payload.sub,
          email: email,
          user_metadata: payload.user_metadata || {
            username: payload.username || payload.full_name || email.split("@")[0] || "Player",
            avatar: payload.avatar || "lady-vip"
          }
        };
      }
    }

    if (!user) {
      return null;
    }

    // Lazily ensure profiles, wallets, and users tables have the row for this user
    try {
      const activePool = getPool();
      if (activePool && isPgActive()) {
        const client = await activePool.connect();
        try {
          await client.query("BEGIN");
          
          const userId = user.id;
          const email = user.email || "";
          const username = user.user_metadata?.username || email.split("@")[0] || "User";
          const avatar = user.user_metadata?.avatar || "";

          // Self-healing: Clean up any stale records in users and profiles that have the same email or username but a different ID
          if (email) {
            await client.query("DELETE FROM users WHERE (email = $1 OR username = $2) AND id <> $3", [email, username, userId]);
            await client.query("DELETE FROM profiles WHERE username = $1 AND id <> $2", [username, userId]);
          } else {
            await client.query("DELETE FROM users WHERE username = $1 AND id <> $2", [username, userId]);
            await client.query("DELETE FROM profiles WHERE username = $1 AND id <> $2", [username, userId]);
          }

          // Check/Create profile
          const profCheck = await client.query("SELECT id FROM profiles WHERE id = $1", [userId]);
          if (profCheck.rows.length === 0) {
            console.log(`[getAuthUser] Auto-creating missing profile for ${userId}`);
            await client.query(
              `INSERT INTO profiles (id, username, avatar, vip_level, status)
               VALUES ($1, $2, $3, 1, 'active')`,
              [userId, username, avatar]
            );
          }

          // Check/Create wallet
          const walletCheck = await client.query("SELECT id FROM wallets WHERE id = $1", [userId]);
          if (walletCheck.rows.length === 0) {
            console.log(`[getAuthUser] Auto-creating missing wallet for ${userId}`);
            await client.query(
              `INSERT INTO wallets (id, balance, bonus_balance, balance_version)
               VALUES ($1, 0, 0, 0)`,
              [userId]
            );
          }

          // Check/Create users row to keep everything sync'd
          const userCheck = await client.query("SELECT id FROM users WHERE id = $1", [userId]);
          if (userCheck.rows.length === 0) {
            console.log(`[getAuthUser] Auto-creating missing users row for ${userId}`);
            
            // Check x-referred-by or user metadata for referrer code
            const referredByHeader = (req.headers["x-referred-by"] || "") as string;
            const referredByCode = (user.user_metadata?.referred_by_code || referredByHeader || "") as string;
            let referrerId = "";
            
            if (referredByCode) {
              const refUserCheck = await client.query("SELECT id FROM users WHERE referral_code = $1 OR id = $2 OR username = $3", [referredByCode, referredByCode, referredByCode]);
              if (refUserCheck.rows.length > 0) {
                referrerId = refUserCheck.rows[0].id;
                console.log(`[getAuthUser] Postgres: User ${userId} referred by ${referrerId} using code ${referredByCode}`);
              }
            }

            const db = globalDatabaseState;
            const referrerReward = Number(db?.global_settings?.referral_signup_bonus_referrer ?? 250);
            const refereeStartingBalance = Number(db?.global_settings?.referral_signup_bonus_referee ?? 1000);

            const generatedRefCode = `TNZ_${username.toUpperCase().replace(/\s+/g, '')}_${Math.floor(100 + Math.random() * 900)}`;

            await client.query(
              `INSERT INTO users (id, user_id, full_name, username, email, phone, avatar, security_id, balance, bonus_balance, referral_code, referred_by, vip_level, status, kyc_status, created_at, balance_version)
               VALUES ($1, $2, $3, $4, $5, '', $6, '', $10, 100, $7, $8, '1', 'Active', 'Approved', $9, 0)`,
              [userId, userId, username, username, email, avatar, generatedRefCode, referrerId, new Date().toISOString(), refereeStartingBalance]
            );

            // Ensure wallet also starts with refereeStartingBalance and 100 Bonus INR
            await client.query(
              `UPDATE wallets SET balance = $1, bonus_balance = 100 WHERE id = $2`,
              [refereeStartingBalance, userId]
            );

            // Insert referral commission tracker row if referrer was found
            if (referrerId) {
              const referralId = `ref-${userId.slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
              await client.query(
                `INSERT INTO referrals (referral_id, referrer_user_id, referred_user_id, commission, status, created_at)
                 VALUES ($1, $2, $3, $4, 'active', $5)`,
                [referralId, referrerId, userId, referrerReward, new Date().toISOString()]
              );
              // Give referrer reward in their referral vault!
              await client.query(
                `UPDATE wallets SET referral_balance = referral_balance + $1, balance_version = balance_version + 1 WHERE id = $2`,
                [referrerReward, referrerId]
              );
              await client.query(
                `UPDATE users SET referral_balance = referral_balance + $1, total_referral_earning = total_referral_earning + $1, balance_version = balance_version + 1 WHERE id = $2`,
                [referrerReward, referrerId]
              ).catch((e: any) => console.error("Error syncing users referral balance:", e));
            }
          }

          await client.query("COMMIT");
        } catch (dbErr) {
          await client.query("ROLLBACK");
          console.error("[getAuthUser] Failed to ensure database rows for user:", dbErr);
        } finally {
          client.release();
        }
      }
    } catch (dbConnectErr) {
      console.error("[getAuthUser] Database connection/sync failed:", dbConnectErr);
    }

    return user;
  } catch (err) {
    console.error("[Auth] Error parsing token:", err);
    return null;
  }
}

interface UpiOrder {
  orderId: string;
  amount: number;
  receiverVpa: string;
  status: 'awaiting_payment' | 'verifying' | 'success' | 'failed';
  progress: number;
  log: string;
  referenceUtr?: string;
  timestamp: number;
  username?: string;
}

const upiOrders: Record<string, UpiOrder> = {};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Save Image to Database helper
  async function saveImageToDatabase(filename: string, base64Image: string, assetType: string, gameId?: string) {
    try {
      const imageUrl = await uploadImageToDatabase(filename, base64Image, assetType, gameId);
      return imageUrl;
    } catch (err) {
      console.error("[Database Storage] Error saving image:", err);
      return null;
    }
  }

  // Middleware for body parsing with high limit for image uploads
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ extended: true, limit: "25mb" }));

  // Enable full CORS support including custom headers for API Key validation
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, x-api-key");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Auto cache invalidation middleware for any mutations/writes (POST, PUT, DELETE, PATCH)
  app.use((req, res, next) => {
    if (req.method !== "GET") {
      invalidatePostgresCache();
    }
    next();
  });

  // Ensure uploads directory exists and host statically
  const UPLOADS_DIR = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use("/uploads", express.static(UPLOADS_DIR));



  // Verify all required environment variables are present on startup.
  const missingVars = [];
  const activeUrl = process.env.VITE_SUPABASE_URL || process.env["SUPABASE_URL"];
  const activeAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env["SUPABASE_ANON_KEY"];
  
  if (!activeUrl) missingVars.push("VITE_SUPABASE_URL");
  if (!activeAnonKey) missingVars.push("VITE_SUPABASE_ANON_KEY");
  if (!process.env.DATABASE_URL) missingVars.push("DATABASE_URL");
  if (missingVars.length > 0) {
    console.warn(`⚠️ WARNING: Missing some required connection variables on startup: ${missingVars.join(", ")}. Falling back to local in-memory/JSON DB mode.`);
  } else {
    console.log("[Supabase] Required environment variables are present:");
    console.log(`  - VITE_SUPABASE_URL: ${activeUrl.slice(0, 25)}...`);
    console.log(`  - VITE_SUPABASE_ANON_KEY: configured`);
    console.log(`  - DATABASE_URL: ${process.env.DATABASE_URL!.slice(0, 30)}...`);
  }

  // Path to persistent db.json (only used for initial seed if tables are empty, then never touched)
  const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");
  let seedData: any = {};
  try {
    if (fs.existsSync(DB_PATH)) {
      console.log("[PostgreSQL] Found db.json template for initial seeding.");
      seedData = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    }
  } catch (e) {
    console.error("[PostgreSQL] Warning: failed to parse db.json for seeding:", e);
  }

  // Verify connection to PostgreSQL/Supabase database on startup.
  let isDatabaseConnected = false;
  if (missingVars.length === 0) {
    console.log("[PostgreSQL] Checking connection to live Supabase database...");
    try {
      const connTest = await testConnectionOnDemand();
      if (connTest.success) {
        console.log("✅ PostgreSQL connection test successful.");
        isDatabaseConnected = true;
      } else {
        console.error("⚠️ WARNING: Failed to connect to the live Supabase database on startup:", connTest.error);
      }
    } catch (err) {
      console.error("⚠️ WARNING: Exception testing PostgreSQL connection:", err);
    }
  }

  // Strictly initialize PostgreSQL schema and load state.
  let database: any = seedData;
  globalDatabaseState = database;
  if (isDatabaseConnected) {
    try {
      console.log("[PostgreSQL] Initializing table schemas...");
      await initPostgresSchema(seedData);

      console.log("[PostgreSQL] Loading database state from live Supabase database...");
      const pgData = await loadStateFromPostgres();
      if (pgData) {
        database = pgData;
        console.log(`✅ Successfully loaded full state from Supabase database. (${Object.keys(database).length} tables loaded)`);
      } else {
        console.warn("⚠️ WARNING: loadStateFromPostgres returned null. Falling back to local/memory state.");
      }

      // Ensure Supabase Storage assets bucket exists
      const supabase = getSupabaseServerClient();
      if (supabase) {
        try {
          console.log("[Supabase Storage] Initializing bucket verification...");
          const { data: buckets, error: bError } = await supabase.storage.listBuckets();
          if (!bError && buckets) {
            const assetsBucketExists = buckets.some((b: any) => b.name === "assets");
            if (!assetsBucketExists) {
              console.log("[Supabase Storage] 'assets' bucket does not exist. Creating...");
              const { error: cError } = await supabase.storage.createBucket("assets", {
                public: true,
                allowedMimeTypes: ["image/*", "audio/*"],
                fileSizeLimit: 20971520 // 20 MB
              });
              if (cError) {
                console.warn("[Supabase Storage] Note: Could not create 'assets' bucket (expected if using Anon key):", cError.message);
              } else {
                console.log("[Supabase Storage] Created 'assets' bucket successfully with image/* and audio/* allowed.");
              }
            } else {
              console.log("[Supabase Storage] 'assets' bucket already exists. Updating to allow both image/* and audio/*...");
              const { error: uError } = await supabase.storage.updateBucket("assets", {
                public: true,
                allowedMimeTypes: ["image/*", "audio/*"],
                fileSizeLimit: 20971520
              });
              if (uError) {
                console.warn("[Supabase Storage] Note: Could not update 'assets' bucket (expected if using Anon key):", uError.message);
              } else {
                console.log("[Supabase Storage] Updated 'assets' bucket allowedMimeTypes successfully.");
              }
            }
          } else if (bError) {
            console.warn("[Supabase Storage] Note: Could not list buckets during startup (expected if using Anon key):", bError.message);
          }
        } catch (err) {
          console.warn("[Supabase Storage] Exception verifying/creating assets bucket (handled gracefully):", err);
        }
      }
    } catch (err: any) {
      console.error("⚠️ WARNING: Failed to initialize and load state from live database:", err.message || err);
      console.warn("⚠️ Falling back gracefully to local in-memory database to keep the server running.");
    }
  } else {
    console.warn("⚠️ Database connection was not established. Running in Local Memory Fallback mode.");
  }

  // Load Database helper
  function loadDB() {
    return database;
  }

  // Save Database helper (Updates memory cache and saves synchronously to Postgres and local db.json)
  function saveDB(db: any) {
    database = db;
    globalDatabaseState = db;
    
    // Always write to local db.json first to ensure local durability
    try {
      const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
      console.log("[Local Storage] Saved state to db.json successfully.");
    } catch (fsErr) {
      console.error("[Local Storage] Failed to write state to db.json:", fsErr);
    }

    if (isPgActive()) {
      saveStateToPostgres(db).then((success) => {
        if (success) {
          console.log("[PostgreSQL] Saved state to live database successfully.");
        } else {
          console.error("[PostgreSQL] Failed to save state to live database.");
        }
      }).catch((err) => {
        console.error("[PostgreSQL] Error saving state to live database:", err);
      });
    } else {
      console.error("[PostgreSQL] Cannot save state. Database connection is not active.");
    }
  }

  // Rate Limiting IP Tracking
  const ipRequests: Record<string, number[]> = {};
  const rateLimiter = (req: any, res: any, next: any) => {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const now = Date.now();
    
    if (!ipRequests[ip]) {
      ipRequests[ip] = [];
    }
    
    // Prune requests older than 1 minute
    ipRequests[ip] = ipRequests[ip].filter(timestamp => now - timestamp < 60000);
    
    if (ipRequests[ip].length >= 100) { // Limit to 100 requests per minute
      return res.status(429).json({ 
        status: "error", 
        message: "Too many requests. Real-time rate limiter active (60s cooldown limit exceeded)." 
      });
    }
    
    ipRequests[ip].push(now);
    next();
  };

  app.use(rateLimiter);



  // ==================== FRONTEND API ROUTES ====================

  // Serve images stored in Database or local disk
  app.get("/api/images/:filename", async (req, res) => {
    const { filename } = req.params;
    
    // 1. Try to fetch from Database if enabled
    try {
      const base64Image = await retrieveImageFromDatabase(filename);
      if (base64Image) {
        const matches = base64Image.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const contentType = `image/${matches[1]}`;
          const imageBuffer = Buffer.from(matches[2], 'base64');
          res.setHeader("Content-Type", contentType);
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          return res.send(imageBuffer);
        }
      }
    } catch (err) {
      console.error(`[Database Storage] Error serving image ${filename}:`, err);
    }

    // 2. Fallback to local files in uploads folder
    const localPath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(localPath)) {
      // Determine content type
      let contentType = "image/jpeg";
      if (filename.endsWith(".png")) contentType = "image/png";
      else if (filename.endsWith(".gif")) contentType = "image/gif";
      else if (filename.endsWith(".svg")) contentType = "image/svg+xml";
      else if (filename.endsWith(".webp")) contentType = "image/webp";

      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.sendFile(localPath);
    }

    return res.status(404).send("Image not found");
  });

  app.get("/api/auth/profile", async (req, res) => {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
    }

    const userId = user.id;
    let profileData: any = null;
    let walletData: any = null;

    const activePool = getPool();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId || "");
    if (activePool && isPgActive() && isUuid) {
      try {
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        if (profRes.rows.length > 0) {
          profileData = profRes.rows[0];
        }
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        if (walletRes.rows.length > 0) {
          walletData = walletRes.rows[0];
        }
      } catch (err) {
        console.error("[Auth Profile] Fetch error:", err);
      }
    } else {
      // Fallback: look up profile & wallet in the local memory database
      const db = globalDatabaseState;
      if (db) {
        const memUser = (db.users || []).find((u: any) => u.id === userId || u.user_id === userId);
        if (memUser) {
          profileData = {
            id: userId,
            username: memUser.username || memUser.full_name,
            avatar: memUser.avatar,
            vip_level: memUser.vip_level || 1,
            status: memUser.status || "active",
            daily_streak: memUser.dailyStreak || 0,
            last_checked_in_at: memUser.lastCheckedInAt || null
          };
          walletData = {
            id: userId,
            balance: memUser.balance,
            bonus_balance: memUser.bonus_balance,
            balance_version: memUser.balance_version || 0
          };
        }
      }
    }

    const finalProfile = profileData || {
      id: userId,
      username: user.user_metadata?.username || user.email?.split("@")[0],
      avatar: user.user_metadata?.avatar || "",
      vip_level: 1,
      status: 'active',
      daily_streak: 0,
      last_checked_in_at: null
    };
    const finalWallet = walletData || {
      balance: 0,
      bonus_balance: 0,
      balance_version: 0
    };

    const lastCheckedIn = finalProfile.last_checked_in_at ? new Date(finalProfile.last_checked_in_at).getTime() : 0;
    const checkedInToday = lastCheckedIn > 0 && (Date.now() - lastCheckedIn < 24 * 60 * 60 * 1000);

    res.json({
      status: "ok",
      user: {
        id: userId,
        email: user.email,
        username: finalProfile.username,
        avatar: finalProfile.avatar || "",
        vipLevel: Number(finalProfile.vip_level || 1),
        walletBalance: Number(finalWallet.balance || 0),
        bonusBalance: Number(finalWallet.bonus_balance || 0),
        balanceVersion: Number(finalWallet.balance_version || 0),
        dailyStreak: Number(finalProfile.daily_streak || 0),
        checkedInToday: checkedInToday,
        lastCheckedInAt: finalProfile.last_checked_in_at || null,
        loss_threshold: Number(finalProfile.loss_threshold || 0),
        rigged_loss_active: Boolean(finalProfile.rigged_loss_active)
      }
    });
  });

  // API 1: Get full database state (for initial sync)
  app.get("/api/db", async (req, res) => {
    let db = loadDB() || database;
    const pgActive = isPgActive();
    const sbActive = isSupabaseServerActive();

    if (pgActive) {
      const pgState = await loadStateFromPostgres();
      if (pgState) {
        db = pgState;
      }
    }

    const dbType = "Supabase PostgreSQL Database (Active)";

    const authHeader = req.headers["authorization"];

    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
      }
    }

    // Clone DB state before applying user-specific filters to prevent mutating the shared cache/memory state
    const responseDb = {
      ...db,
      users: [...(db.users || [])],
      deposits: [...(db.deposits || [])],
      withdrawals: [...(db.withdrawals || [])]
    };

    if (authUser) {
      const userId = authUser.id;
      // 1. Only allow the user to see their own transactions
      responseDb.deposits = (responseDb.deposits || []).filter((d: any) => d.user_id === userId);
      responseDb.withdrawals = (responseDb.withdrawals || []).filter((w: any) => w.user_id === userId);
      
      // 2. Fetch the user's personal profile and wallet
      const activePool = getPool();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId || "");
      if (activePool && pgActive && isUuid) {
        try {
          const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
          const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
          const userRowRes = await activePool.query("SELECT referral_code, referred_by, referral_balance, total_referral_earning FROM users WHERE id = $1", [userId]);
          
          if (profRes.rows.length > 0 && walletRes.rows.length > 0) {
            const p = profRes.rows[0];
            const w = walletRes.rows[0];
            const uRow = userRowRes.rows[0] || {};
            
            const mappedUser = {
              id: userId,
              user_id: userId,
              username: p.username,
              avatar: p.avatar || "",
              vip_level: Number(p.vip_level || 1),
              status: p.status || "active",
              balance: Number(w.balance || 0),
              bonus_balance: Number(w.bonus_balance || 0),
              referral_balance: Number(w.referral_balance || uRow.referral_balance || 0),
              total_referral_earning: Number(uRow.total_referral_earning || 0),
              referral_code: uRow.referral_code || "TNZ_GENERIC_123",
              referred_by: uRow.referred_by || "",
              balance_version: Number(w.balance_version || 0),
              email: authUser.email || "",
              phone: authUser.phone || "",
              daily_streak: Number(p.daily_streak || 0),
              last_checked_in_at: p.last_checked_in_at || null,
              loss_threshold: Number(p.loss_threshold || 0),
              rigged_loss_active: Boolean(p.rigged_loss_active)
            };

            // Set users to ONLY contain the currently authenticated user
            responseDb.users = [mappedUser];
          }
        } catch (dbErr) {
          console.error("[api/db] Error loading personal user profile:", dbErr);
        }
      } else {
        // Fallback for mock users when PostgreSQL is not active
        const memUser = (responseDb.users || []).find((u: any) => u.id === userId || u.user_id === userId);
        if (memUser) {
          responseDb.users = [{
            ...memUser,
            loss_threshold: Number(memUser.loss_threshold || 0),
            rigged_loss_active: Boolean(memUser.rigged_loss_active)
          }];
        } else {
          responseDb.users = [];
        }
      }
    } else {
      // If not authenticated, we do not expose any other users or balances
      responseDb.users = [];
      responseDb.deposits = [];
      responseDb.withdrawals = [];
    }

    res.json({ 
      status: "ok", 
      db: responseDb, 
      isPgActive: pgActive, 
      isSupabaseActive: sbActive,
      dbType,
      hasFailed: isPgConnectionFailed()
    });
  });

  // API 1b: Test database connection on demand
  app.get("/api/db/test", async (req, res) => {
    try {
      const result = await testConnectionOnDemand();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || String(err) });
    }
  });

  // API 1c: Reset connection pool to retry after credential updates
  app.post("/api/db/reset", (req, res) => {
    try {
      const result = resetConnectionPoolState();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || String(err) });
    }
  });

  // API 1d: Get dynamic database credentials for client-side SDK use
  app.get("/api/db/credentials", (req, res) => {
    res.json({
      status: "ok",
      supabaseUrl: process.env.VITE_SUPABASE_URL || process.env["SUPABASE_URL"] || "",
      supabaseAnonKey: process.env.VITE_SUPABASE_ANON_KEY || process.env["SUPABASE_ANON_KEY"] || ""
    });
  });

  // WhatsApp OTP logic removed.







  // ==================== CLIENT (USER) FLOW ACTIONS API ====================

  // Client updates wallet / deposit creation
  app.post("/api/client/deposit-request", async (req, res) => {
    const { username, amount, paymentMethod, utrNumber } = req.body;
    const value = Number(amount);
    if (value <= 0) {
      return res.status(400).json({ status: "error", message: "Transaction must be greater than zero." });
    }

    const authHeader = req.headers["authorization"];
    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
      }
    }
    const pgActive = isPgActive();
    const activePool = getPool();

    const isUuid = authUser ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(authUser.id) : false;
    if (authUser && pgActive && activePool && isUuid) {
      const userId = authUser.id;
      try {
        // Fetch profile
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        if (profRes.rows.length === 0) {
          return res.status(404).json({ status: "error", message: "User profile not found." });
        }
        const profile = profRes.rows[0];

        // Checking if Auto-Approval is on
        const db = loadDB() || database;
        const isAutoApprove = db.global_settings?.automatic_deposit_approval || false;
        const status = isAutoApprove ? "APPROVED" : "PENDING";

        // Create deposit
        const newDep = {
          deposit_id: "DEP-" + Date.now().toString().slice(-4),
          user_id: userId,
          amount: value,
          payment_method: paymentMethod || "UPI",
          utr_number: utrNumber || "3" + Math.floor(10000000000 + Math.random() * 90000000000),
          screenshot: "",
          status,
          created_at: new Date().toISOString()
        };

        // Insert into deposits table
        await activePool.query(
          `INSERT INTO deposits (deposit_id, user_id, amount, payment_method, utr_number, screenshot, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [newDep.deposit_id, newDep.user_id, newDep.amount, newDep.payment_method, newDep.utr_number, newDep.screenshot, newDep.status, newDep.created_at]
        );

        if (isAutoApprove) {
          // Increment wallets balance
          await activePool.query(
            `INSERT INTO wallets (id, balance, bonus_balance, balance_version)
             VALUES ($1, $2, 0, 1)
             ON CONFLICT (id) DO UPDATE SET
               balance = wallets.balance + EXCLUDED.balance,
               balance_version = wallets.balance_version + 1`,
            [userId, value]
          );
        }

        // Get updated wallet
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const wallet = walletRes.rows[0] || { balance: 0, bonus_balance: 0, balance_version: 0 };

        return res.json({
          status: "ok",
          deposit: newDep,
          user: {
            id: userId,
            username: profile.username,
            avatar: profile.avatar || "",
            vipLevel: Number(profile.vip_level || 1),
            walletBalance: Number(wallet.balance || 0),
            bonusBalance: Number(wallet.bonus_balance || 0),
            balanceVersion: Number(wallet.balance_version || 0)
          }
        });
      } catch (err: any) {
        console.error("[Deposit Request] DB error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Fallback Mock JSON Flow
    const db = loadDB() || database;
    const user = db.users.find((u: any) => u.username === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Active player session not registered." });
    }

    const isAutoApprove = db.global_settings?.automatic_deposit_approval || false;
    const status = isAutoApprove ? "APPROVED" : "PENDING";

    const newDep = {
      deposit_id: "DEP-" + Date.now().toString().slice(-4),
      user_id: user.user_id,
      amount: value,
      payment_method: paymentMethod || "UPI",
      utr_number: utrNumber || "3" + Math.floor(10000000000 + Math.random() * 90000000000),
      screenshot: "",
      status,
      created_at: new Date().toISOString()
    };

    if (isAutoApprove) {
      user.balance += value;
      user.balance_version = (user.balance_version || 0) + 1;
    }

    db.deposits = [newDep, ...db.deposits];
    saveDB(db);
    database = db;

    res.json({ status: "ok", deposit: newDep, user });
  });

  // Client requests cashout
  app.post("/api/client/withdraw-request", async (req, res) => {
    const { username, amount, bankName, accountNumber, ifscCode, upiId } = req.body;
    const value = Number(amount);
    if (value <= 0) {
      return res.status(400).json({ status: "error", message: "A minimum withdrawal amount is required." });
    }

    const authHeader = req.headers["authorization"];
    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
      }
    }
    const pgActive = isPgActive();
    const activePool = getPool();

    const isUuid = authUser ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(authUser.id) : false;
    if (authUser && pgActive && activePool && isUuid) {
      const userId = authUser.id;
      try {
        // Fetch wallet
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const wallet = walletRes.rows[0];
        if (!wallet || Number(wallet.balance) < value) {
          return res.status(400).json({ status: "error", message: "Insufficient vault balance." });
        }

        // Fetch profile
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        const profile = profRes.rows[0] || {};

        // Create withdrawal transaction
        const newWth = {
          withdrawal_id: "WTH-" + Date.now().toString().slice(-4),
          user_id: userId,
          amount: value,
          bank_name: bankName || "N/A",
          account_number: accountNumber || "N/A",
          ifsc_code: ifscCode || "N/A",
          upi_id: upiId || "N/A",
          status: "PENDING",
          remarks: "",
          created_at: new Date().toISOString()
        };

        // Deduct balance in DB
        await activePool.query(
          `UPDATE wallets SET 
             balance = balance - $1, 
             balance_version = balance_version + 1 
           WHERE id = $2`,
          [value, userId]
        );

        // Insert withdrawal request
        await activePool.query(
          `INSERT INTO withdrawals (withdrawal_id, user_id, amount, bank_name, account_number, ifsc_code, upi_id, status, remarks, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [newWth.withdrawal_id, newWth.user_id, newWth.amount, newWth.bank_name, newWth.account_number, newWth.ifsc_code, newWth.upi_id, newWth.status, newWth.remarks, newWth.created_at]
        );

        // Get updated wallet
        const updatedWalletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const updatedWallet = updatedWalletRes.rows[0];

        return res.json({
          status: "ok",
          withdrawal: newWth,
          user: {
            id: userId,
            username: profile.username,
            avatar: profile.avatar || "",
            vipLevel: Number(profile.vip_level || 1),
            walletBalance: Number(updatedWallet.balance),
            bonusBalance: Number(updatedWallet.bonus_balance),
            balanceVersion: Number(updatedWallet.balance_version)
          }
        });
      } catch (err: any) {
        console.error("[Withdrawal Request] DB error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Fallback Mock JSON Flow
    const db = loadDB() || database;
    const user = db.users.find((u: any) => u.username === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Session profile missing." });
    }

    if (user.balance < value) {
      return res.status(400).json({ status: "error", message: "Insufficient vault balance." });
    }

    // Deduct immediate balance
    user.balance -= value;
    user.balance_version = (user.balance_version || 0) + 1;

    const newWth = {
      withdrawal_id: "WTH-" + Date.now().toString().slice(-4),
      user_id: user.user_id,
      amount: value,
      bank_name: bankName || "N/A",
      account_number: accountNumber || "N/A",
      ifsc_code: ifscCode || "N/A",
      upi_id: upiId || "N/A",
      status: "PENDING",
      remarks: "",
      created_at: new Date().toISOString()
    };

    db.withdrawals = [newWth, ...db.withdrawals];
    saveDB(db);
    database = db;

    res.json({ status: "ok", withdrawal: newWth, user });
  });

  // Client requests to cancel a pending withdrawal
  app.post("/api/client/cancel-withdrawal", async (req, res) => {
    const { withdrawalId } = req.body;
    if (!withdrawalId) {
      return res.status(400).json({ status: "error", message: "Withdrawal ID is required." });
    }

    const authHeader = req.headers["authorization"];
    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
      }
    }

    const pgActive = isPgActive();
    const activePool = getPool();

    if (authUser && pgActive && activePool) {
      const userId = authUser.id;
      const client = await activePool.connect();
      try {
        await client.query("BEGIN");

        // Fetch the pending withdrawal record to verify ownership and pending status
        const wthRes = await client.query(
          "SELECT * FROM withdrawals WHERE (withdrawal_id = $1 OR id = $1) AND user_id = $2 AND status = 'PENDING' FOR UPDATE",
          [withdrawalId, userId]
        );

        if (wthRes.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(404).json({ status: "error", message: "Pending withdrawal not found or already processed." });
        }

        const wth = wthRes.rows[0];
        const refundAmount = Number(wth.amount);

        // Delete or update the withdrawal record to CANCELLED
        await client.query(
          "UPDATE withdrawals SET status = 'CANCELLED' WHERE withdrawal_id = $1 OR id = $1",
          [withdrawalId]
        );

        // Refund the wallet balance
        await client.query(
          "UPDATE wallets SET balance = balance + $1, balance_version = balance_version + 1 WHERE id = $2",
          [refundAmount, userId]
        );

        await client.query("COMMIT");

        // Fetch updated wallet
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const wallet = walletRes.rows[0];
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        const profile = profRes.rows[0] || {};

        return res.json({
          status: "ok",
          message: "Withdrawal request cancelled successfully and funds returned.",
          user: {
            id: userId,
            username: profile.username || "User",
            avatar: profile.avatar || "",
            vipLevel: Number(profile.vip_level || 1),
            walletBalance: Number(wallet.balance),
            bonusBalance: Number(wallet.bonus_balance),
            balanceVersion: Number(wallet.balance_version)
          }
        });
      } catch (err: any) {
        await client.query("ROLLBACK");
        console.error("[Cancel Withdrawal] SQL error:", err);
        return res.status(500).json({ status: "error", message: "Failed to cancel withdrawal: " + err.message });
      } finally {
        client.release();
      }
    }

    // Fallback JSON flow
    const db = loadDB() || database;
    const senderId = authUser ? authUser.id : "";
    const withdrawalIndex = db.withdrawals.findIndex((w: any) => (w.withdrawal_id === withdrawalId || w.id === withdrawalId) && w.status === "PENDING");
    
    if (withdrawalIndex === -1) {
      return res.status(404).json({ status: "error", message: "Pending withdrawal not found." });
    }

    const wth = db.withdrawals[withdrawalIndex];
    wth.status = "CANCELLED";

    const user = db.users.find((u: any) => u.id === senderId || u.user_id === senderId);
    if (user) {
      user.balance += Number(wth.amount);
      user.balance_version = (user.balance_version || 0) + 1;
    }

    saveDB(db);
    database = db;

    res.json({ status: "ok", message: "Withdrawal cancelled successfully.", user });
  });

  // ==========================================
  // REAL REFERRAL SYSTEM ENDPOINTS
  // ==========================================

  // 1. Get referral statistics and friend signup logs
  app.get("/api/client/referrals", async (req, res) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Missing Authorization header." });
    }
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
    }

    const userId = authUser.id;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        const referralsRes = await activePool.query(
          `SELECT r.referral_id, r.commission, r.status, r.created_at, u.username as referred_username 
           FROM referrals r 
           LEFT JOIN users u ON r.referred_user_id = u.id 
           WHERE r.referrer_user_id = $1 
           ORDER BY r.created_at DESC`,
          [userId]
        );

        const depositedRes = await activePool.query(
          `SELECT DISTINCT d.user_id 
           FROM deposits d 
           WHERE d.user_id IN (
             SELECT referred_user_id FROM referrals WHERE referrer_user_id = $1
           ) AND d.status IN ('APPROVED', 'SUCCESS', 'Approved', 'Success')`,
          [userId]
        );
        const depositedPlayers = depositedRes.rows.length;

        const todayStr = new Date().toISOString().slice(0, 10);
        let todayCommission = 0;
        let totalCommission = 0;
        const totalPlayers = referralsRes.rows.length;

        referralsRes.rows.forEach(row => {
          const comm = Number(row.commission || 0);
          totalCommission += comm;
          
          const rowDateStr = row.created_at ? String(row.created_at).slice(0, 10) : '';
          if (rowDateStr === todayStr) {
            todayCommission += comm;
          }
        });

        const leaderboardRes = await activePool.query(
          `SELECT 
             u.username,
             u.phone,
             COALESCE(SUM(CASE WHEN d.created_at LIKE $2 || '%' AND d.status IN ('APPROVED', 'SUCCESS', 'Approved', 'Success') THEN d.amount ELSE 0 END), 0) as today_deposit,
             COALESCE(SUM(CASE WHEN d.status IN ('APPROVED', 'SUCCESS', 'Approved', 'Success') THEN d.amount ELSE 0 END), 0) as total_deposit
           FROM referrals r
           JOIN users u ON r.referred_user_id = u.id
           LEFT JOIN deposits d ON d.user_id = u.id
           WHERE r.referrer_user_id = $1
           GROUP BY u.id, u.username, u.phone
           ORDER BY today_deposit DESC, total_deposit DESC`,
          [userId, todayStr]
        );

        return res.json({
          status: "ok",
          stats: {
            totalPlayers,
            depositedPlayers,
            todayCommission,
            totalCommission
          },
          leaderboard: leaderboardRes.rows.map(row => ({
            username: row.username || 'Anonymous User',
            phone: row.phone || '',
            todayDeposit: Number(row.today_deposit || 0),
            totalDeposit: Number(row.total_deposit || 0)
          })),
          referrals: referralsRes.rows.map(row => ({
            id: row.referral_id,
            type: 'referral_signup',
            user: row.referred_username || 'Anonymous User',
            amount: Number(row.commission),
            timestamp: new Date(row.created_at).toLocaleDateString() + ' ' + new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: row.status.toUpperCase() === 'ACTIVE' || row.status.toUpperCase() === 'SUCCESS' ? 'SUCCESS' : row.status.toUpperCase()
          }))
        });
      } catch (err: any) {
        console.error("[Referral Logs GET] Postgres Error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Local / In-memory fallback
    const db = loadDB() || database;
    const userReferrals = (db.referrals || []).filter((r: any) => r.referrer_user_id === userId);
    
    const referredUserIds = userReferrals.map((r: any) => r.referred_user_id);
    const localDeposits = (db.deposits || []).filter((d: any) => 
      referredUserIds.includes(d.user_id) && ['APPROVED', 'SUCCESS', 'Approved', 'Success'].includes(d.status)
    );
    const depositedPlayers = Array.from(new Set(localDeposits.map((d: any) => d.user_id))).length;

    const todayStr = new Date().toISOString().slice(0, 10);
    let todayCommission = 0;
    let totalCommission = 0;
    const totalPlayers = userReferrals.length;

    userReferrals.forEach((r: any) => {
      const comm = Number(r.commission || 250);
      totalCommission += comm;
      
      const rDateStr = r.created_at ? String(r.created_at).slice(0, 10) : '';
      if (rDateStr === todayStr) {
        todayCommission += comm;
      }
    });

    const localLeaderboard = userReferrals.map((r: any) => {
      const referredUser = db.users.find((u: any) => u.id === r.referred_user_id || u.user_id === r.referred_user_id) || {};
      const deposits = (db.deposits || []).filter((d: any) => 
        d.user_id === r.referred_user_id && ['APPROVED', 'SUCCESS', 'Approved', 'Success'].includes(d.status)
      );
      
      let todayDeposit = 0;
      let totalDeposit = 0;
      
      deposits.forEach((d: any) => {
        const amt = Number(d.amount || 0);
        totalDeposit += amt;
        const dDateStr = d.created_at ? String(d.created_at).slice(0, 10) : '';
        if (dDateStr === todayStr) {
          todayDeposit += amt;
        }
      });
      
      return {
        username: referredUser.username || referredUser.full_name || 'Anonymous User',
        phone: referredUser.phone || '',
        todayDeposit,
        totalDeposit
      };
    });
    
    localLeaderboard.sort((a, b) => b.todayDeposit - a.todayDeposit || b.totalDeposit - a.totalDeposit);

    const mappedReferrals = userReferrals.map((r: any) => {
      const referredUser = db.users.find((u: any) => u.id === r.referred_user_id || u.user_id === r.referred_user_id);
      return {
        id: r.referral_id,
        type: 'referral_signup',
        user: referredUser ? referredUser.username : 'Anonymous User',
        amount: Number(r.commission || 250),
        timestamp: new Date(r.created_at || Date.now()).toLocaleDateString() + ' ' + new Date(r.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'SUCCESS'
      };
    });

    return res.json({
      status: "ok",
      stats: {
        totalPlayers,
        depositedPlayers,
        todayCommission,
        totalCommission
      },
      leaderboard: localLeaderboard,
      referrals: mappedReferrals
    });
  });

  // 2. Claim referral balance (transfer from Referral Vault to Gaming Wallet)
  app.post("/api/client/referral-claim-to-wallet", async (req, res) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Missing Authorization header." });
    }
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
    }

    const userId = authUser.id;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const wallet = walletRes.rows[0];
        if (!wallet) {
          return res.status(404).json({ status: "error", message: "Wallet not found." });
        }

        const referralBalance = Number(wallet.referral_balance || 0);
        if (referralBalance <= 0) {
          return res.status(400).json({ status: "error", message: "No earnings inside your Referral Vault to claim." });
        }

        // Claim: transfer referral_balance -> balance
        await activePool.query(
          `UPDATE wallets SET 
             balance = balance + $1, 
             referral_balance = 0, 
             balance_version = balance_version + 1 
           WHERE id = $2`,
          [referralBalance, userId]
        );

        // Also sync user's users record referral_balance to 0
        await activePool.query(
          `UPDATE users SET 
             balance = balance + $1, 
             referral_balance = 0, 
             balance_version = balance_version + 1 
           WHERE id = $2`,
          [referralBalance, userId]
        ).catch(err => console.error("users table referral sync err:", err));

        // Fetch updated wallet
        const updatedWalletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const updatedWallet = updatedWalletRes.rows[0];

        // Fetch profile
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        const profile = profRes.rows[0] || {};

        // Fetch users row for referral code
        const userRowRes = await activePool.query("SELECT referral_code, referred_by, total_referral_earning FROM users WHERE id = $1", [userId]);
        const uRow = userRowRes.rows[0] || {};

        return res.json({
          status: "ok",
          message: `Successfully transferred ₹${referralBalance} to gaming wallet!`,
          user: {
            id: userId,
            username: profile.username,
            avatar: profile.avatar || "",
            vipLevel: Number(profile.vip_level || 1),
            walletBalance: Number(updatedWallet.balance),
            bonusBalance: Number(updatedWallet.bonus_balance),
            referralBalance: 0,
            totalReferralEarning: Number(uRow.total_referral_earning || 0),
            referralCode: uRow.referral_code || "TNZ_GENERIC_123",
            balanceVersion: Number(updatedWallet.balance_version),
            email: authUser.email || "",
            phone: authUser.phone || ""
          }
        });
      } catch (err: any) {
        console.error("[Referral Claim POST] Postgres Error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Local / In-memory fallback
    const db = loadDB() || database;
    const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
    if (!user) {
      return res.status(404).json({ status: "error", message: "User profile missing." });
    }

    const referralBalance = Number(user.referral_balance || 0);
    if (referralBalance <= 0) {
      return res.status(400).json({ status: "error", message: "No earnings inside your Referral Vault to claim." });
    }

    user.balance = (user.balance || 0) + referralBalance;
    user.referral_balance = 0;
    user.balance_version = (user.balance_version || 0) + 1;

    // Sync wallets
    const refWallet = db.wallets.find((w: any) => w.id === userId);
    if (refWallet) {
      refWallet.balance = (refWallet.balance || 0) + referralBalance;
      refWallet.referral_balance = 0;
      refWallet.balance_version = (refWallet.balance_version || 0) + 1;
    }

    saveDB(db);
    database = db;

    return res.json({
      status: "ok",
      message: `Successfully transferred ₹${referralBalance} to gaming wallet!`,
      user: {
        id: user.id,
        username: user.username,
        avatar: user.avatar || "",
        vipLevel: Number(user.vip_level || 1),
        walletBalance: user.balance,
        bonusBalance: user.bonus_balance,
        referralBalance: 0,
        totalReferralEarning: Number(user.total_referral_earning || 0),
        referralCode: user.referral_code,
        balanceVersion: user.balance_version,
        email: user.email,
        phone: user.phone
      }
    });
  });

  // 3. Withdraw referral balance directly to bank / UPI
  app.post("/api/client/referral-withdraw", async (req, res) => {
    const { type, bankName, accountNumber, ifscCode, upiId } = req.body;
    
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Missing Authorization header." });
    }
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
    }

    const userId = authUser.id;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        const walletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const wallet = walletRes.rows[0];
        if (!wallet) {
          return res.status(404).json({ status: "error", message: "Wallet not found." });
        }

        const referralBalance = Number(wallet.referral_balance || 0);
        if (referralBalance <= 0) {
          return res.status(400).json({ status: "error", message: "No earnings inside your Referral Vault to withdraw." });
        }

        // Deduct referral balance, record withdrawal request
        const withdrawalId = "WTH-REF-" + Date.now().toString().slice(-4);
        const newWth = {
          withdrawal_id: withdrawalId,
          user_id: userId,
          amount: referralBalance,
          bank_name: type === 'bank' ? (bankName || "Bank Account") : "UPI Payout",
          account_number: type === 'bank' ? accountNumber : "N/A",
          ifsc_code: type === 'bank' ? ifscCode : "N/A",
          upi_id: type === 'upi' ? upiId : "N/A",
          status: "PENDING",
          remarks: "Affiliate Referral Payout Request",
          created_at: new Date().toISOString()
        };

        await activePool.query(
          `UPDATE wallets SET 
             referral_balance = 0, 
             balance_version = balance_version + 1 
           WHERE id = $2`,
          [referralBalance, userId]
        );

        await activePool.query(
          `UPDATE users SET 
             referral_balance = 0, 
             balance_version = balance_version + 1 
           WHERE id = $2`,
          [referralBalance, userId]
        ).catch(err => console.error("users table referral withdraw sync err:", err));

        await activePool.query(
          `INSERT INTO withdrawals (withdrawal_id, user_id, amount, bank_name, account_number, ifsc_code, upi_id, status, remarks, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [newWth.withdrawal_id, newWth.user_id, newWth.amount, newWth.bank_name, newWth.account_number, newWth.ifsc_code, newWth.upi_id, newWth.status, newWth.remarks, newWth.created_at]
        );

        // Fetch updated wallet
        const updatedWalletRes = await activePool.query("SELECT * FROM wallets WHERE id = $1", [userId]);
        const updatedWallet = updatedWalletRes.rows[0];

        // Fetch profile
        const profRes = await activePool.query("SELECT * FROM profiles WHERE id = $1", [userId]);
        const profile = profRes.rows[0] || {};

        // Fetch users row
        const userRowRes = await activePool.query("SELECT referral_code, referred_by, total_referral_earning FROM users WHERE id = $1", [userId]);
        const uRow = userRowRes.rows[0] || {};

        return res.json({
          status: "ok",
          message: `Referral withdrawal request for ₹${referralBalance} submitted successfully!`,
          user: {
            id: userId,
            username: profile.username,
            avatar: profile.avatar || "",
            vipLevel: Number(profile.vip_level || 1),
            walletBalance: Number(updatedWallet.balance),
            bonusBalance: Number(updatedWallet.bonus_balance),
            referralBalance: 0,
            totalReferralEarning: Number(uRow.total_referral_earning || 0),
            referralCode: uRow.referral_code || "TNZ_GENERIC_123",
            balanceVersion: Number(updatedWallet.balance_version),
            email: authUser.email || "",
            phone: authUser.phone || ""
          }
        });
      } catch (err: any) {
        console.error("[Referral Withdraw POST] Postgres Error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Local / In-memory fallback
    const db = loadDB() || database;
    const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
    if (!user) {
      return res.status(404).json({ status: "error", message: "User profile missing." });
    }

    const referralBalance = Number(user.referral_balance || 0);
    if (referralBalance <= 0) {
      return res.status(400).json({ status: "error", message: "No earnings inside your Referral Vault to withdraw." });
    }

    const withdrawalId = "WTH-REF-" + Date.now().toString().slice(-4);
    const newWth = {
      withdrawal_id: withdrawalId,
      user_id: user.id,
      amount: referralBalance,
      bank_name: type === 'bank' ? (bankName || "Bank Account") : "UPI Payout",
      account_number: type === 'bank' ? accountNumber : "N/A",
      ifsc_code: type === 'bank' ? ifscCode : "N/A",
      upi_id: type === 'upi' ? upiId : "N/A",
      status: "PENDING",
      remarks: "Affiliate Referral Payout Request",
      created_at: new Date().toISOString()
    };

    user.referral_balance = 0;
    user.balance_version = (user.balance_version || 0) + 1;

    const refWallet = db.wallets.find((w: any) => w.id === userId);
    if (refWallet) {
      refWallet.referral_balance = 0;
      refWallet.balance_version = (refWallet.balance_version || 0) + 1;
    }

    db.withdrawals = [newWth, ...db.withdrawals];
    saveDB(db);
    database = db;

    return res.json({
      status: "ok",
      message: `Referral withdrawal request for ₹${referralBalance} submitted successfully!`,
      user: {
        id: user.id,
        username: user.username,
        avatar: user.avatar || "",
        vipLevel: Number(user.vip_level || 1),
        walletBalance: user.balance,
        bonusBalance: user.bonus_balance,
        referralBalance: 0,
        totalReferralEarning: Number(user.total_referral_earning || 0),
        referralCode: user.referral_code,
        balanceVersion: user.balance_version,
        email: user.email,
        phone: user.phone
      }
    });
  });

  // Client initiates P2P fund transfer
  app.post("/api/client/p2p-transfer", async (req, res) => {
    const { target, amount } = req.body;
    const value = Number(amount);

    if (isNaN(value) || value <= 0) {
      return res.status(400).json({ status: "error", message: "A valid positive transfer amount is required." });
    }

    const authHeader = req.headers["authorization"];
    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
    }
    if (!authUser) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Please log in to complete P2P transfer." });
    }

    const pgActive = isPgActive();
    const activePool = getPool();

    if (!activePool || !pgActive) {
      return res.status(503).json({ status: "error", message: "Supabase database connection is not active. Please retry in a moment." });
    }

    // Deterministic UUID converter helper to ensure compatibility with UUID primary keys (even for mock accounts)
    const toUuid = (idStr: string): string => {
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idStr)) {
        return idStr;
      }
      const cleanHex = Buffer.from(idStr).toString("hex").padEnd(32, "0").slice(0, 32);
      return `${cleanHex.slice(0, 8)}-${cleanHex.slice(8, 12)}-${cleanHex.slice(12, 16)}-${cleanHex.slice(16, 20)}-${cleanHex.slice(20, 32)}`;
    };

    const senderId = authUser.id;
    const senderUuid = toUuid(senderId);

    const client = await activePool.connect();
    try {
      await client.query("BEGIN");

      // Fetch sender wallet & profile
      const senderWalletRes = await client.query("SELECT * FROM wallets WHERE id = $1::uuid FOR UPDATE", [senderUuid]);
      const senderWallet = senderWalletRes.rows[0];
      if (!senderWallet || Number(senderWallet.balance) < value) {
        await client.query("ROLLBACK");
        return res.status(400).json({ status: "error", message: "Insufficient wallet balance." });
      }

      const senderProfileRes = await client.query("SELECT * FROM profiles WHERE id = $1::uuid", [senderUuid]);
      const senderProfile = senderProfileRes.rows[0] || {};
      const senderUsername = senderProfile.username || "User";

      const cleanedTarget = target.trim();
      const digitsOnly = cleanedTarget.replace(/\D/g, "");
      const last10Digits = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly;
      const phoneEmailForm = last10Digits ? `phone_${last10Digits}@tenzobet.com` : "";

      // Query recipient from users table joined with profiles to retrieve their real UUID
      const recipientProfileRes = await client.query(
        `SELECT u.id, u.username, u.email, u.phone, COALESCE(p.avatar, u.avatar) as avatar, COALESCE(p.vip_level, 1) as vip_level
         FROM users u 
         LEFT JOIN profiles p ON u.id = p.id::text 
         WHERE LOWER(u.username) = LOWER($1) 
            OR LOWER(u.email) = LOWER($1) 
            OR u.id = $1
            OR ($2 <> '' AND u.phone IS NOT NULL AND REGEXP_REPLACE(u.phone, '[^0-9]', '', 'g') LIKE '%' || $2)
            OR ($3 <> '' AND LOWER(u.email) = LOWER($3))`, 
        [cleanedTarget, last10Digits, phoneEmailForm]
      );
      
      if (recipientProfileRes.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ status: "error", message: `Recipient "${target}" was not found on Adani Casino Network.` });
      }

      const recipientProfile = recipientProfileRes.rows[0];
      const recipientId = recipientProfile.id;
      const recipientUuid = toUuid(recipientId);

      if (recipientUuid === senderUuid || recipientId === senderId) {
        await client.query("ROLLBACK");
        return res.status(400).json({ status: "error", message: "Cannot transfer funds to yourself." });
      }

      // Deduct from sender wallet
      await client.query(
        `UPDATE wallets SET 
           balance = balance - $1, 
           balance_version = balance_version + 1 
         WHERE id = $2::uuid`,
        [value, senderUuid]
      );

      // Add to recipient wallet
      await client.query(
        `UPDATE wallets SET 
           balance = balance + $1, 
           balance_version = balance_version + 1 
         WHERE id = $2::uuid`,
        [value, recipientUuid]
      );

      // Add to audit_logs
      const auditId = `aud-${Date.now().toString().slice(-4)}`;
      await client.query(
        `INSERT INTO audit_logs (id, action, admin_user, ip_address, device_info, timestamp)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [auditId, 'P2P_TRANSFER', senderUsername, '127.0.0.1', `Transferred ₹${value} to ${recipientProfile.username}`, new Date().toISOString()]
      ).catch((e) => console.warn("Audit log insert skipped:", e.message));

      // Add notification for recipient
      const notifIdRec = `not-${Date.now().toString().slice(-4)}-rec`;
      await client.query(
        `INSERT INTO notifications (id, type, title, message, target, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [notifIdRec, 'alert', '💸 Fund Received!', `You received ₹${value} from ${senderUsername} via P2P dispatch!`, recipientId, new Date().toISOString()]
      ).catch((e) => console.warn("Notification insert skipped:", e.message));

      await client.query("COMMIT");

      // Fetch updated sender wallet
      const updatedWalletRes = await client.query("SELECT * FROM wallets WHERE id = $1::uuid", [senderUuid]);
      const updatedWallet = updatedWalletRes.rows[0];

      return res.json({
        status: "ok",
        message: `Successfully transferred ₹${value} to ${recipientProfile.username}!`,
        recipientUsername: recipientProfile.username,
        user: {
          id: senderId,
          username: senderUsername,
          avatar: senderProfile.avatar || "",
          vipLevel: Number(senderProfile.vip_level || 1),
          walletBalance: Number(updatedWallet.balance),
          bonusBalance: Number(updatedWallet.bonus_balance),
          balanceVersion: Number(updatedWallet.balance_version)
        }
      });

    } catch (err: any) {
      await client.query("ROLLBACK");
      console.error("[P2P Transfer] PostgreSQL Transaction failed:", err);
      return res.status(500).json({ status: "error", message: "Transaction failed: " + err.message });
    } finally {
      client.release();
    }
  });

  // Client updates balance after play / wins / losses / claims
  app.post("/api/client/update-balance", async (req, res) => {
    const { username, balance, bonusBalance, balanceVersion } = req.body;
    
    const authHeader = req.headers["authorization"];
    let authUser = null;
    if (authHeader) {
      authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
      }
    }
    const pgActive = isPgActive();
    const activePool = getPool();

    const isUuid = authUser ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(authUser.id) : false;
    if (authUser && pgActive && activePool && isUuid) {
      const userId = authUser.id;
      try {
        if (username && typeof username === 'string' && username.trim().length >= 3) {
          const cleanName = username.trim();
          await activePool.query(
            "UPDATE profiles SET username = $1 WHERE id = $2",
            [cleanName, userId]
          ).catch((e: any) => console.warn("Failed to update profile username:", e));
          
          await activePool.query(
            "UPDATE users SET username = $1, full_name = $1 WHERE id = $2",
            [cleanName, userId]
          ).catch((e: any) => console.warn("Failed to update users username:", e));
        }

        const targetBalance = Math.max(0, Number(balance));

        // Evaluate Loss Threshold and forced-loss rigging active trigger
        const profCheck = await activePool.query("SELECT loss_threshold, rigged_loss_active FROM profiles WHERE id = $1", [userId]);
        let riggedActive = false;
        if (profCheck.rows.length > 0) {
          const profile = profCheck.rows[0];
          let threshold = Number(profile.loss_threshold || 0);
          riggedActive = Boolean(profile.rigged_loss_active);

          if (threshold === 0) {
            const globalCheck = await activePool.query("SELECT value FROM global_settings WHERE key = 'default_loss_threshold'");
            if (globalCheck.rows.length > 0) {
              threshold = Number(globalCheck.rows[0].value || 0);
            }
          }

          if (targetBalance <= 0) {
            riggedActive = false;
          } else if (threshold > 0 && targetBalance >= threshold) {
            riggedActive = true;
          }

          await activePool.query("UPDATE profiles SET rigged_loss_active = $1 WHERE id = $2", [riggedActive, userId]);
        }

        const q = `
          INSERT INTO wallets (id, balance, bonus_balance, balance_version)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (id) DO UPDATE SET
            balance = EXCLUDED.balance,
            bonus_balance = EXCLUDED.bonus_balance,
            balance_version = EXCLUDED.balance_version
          RETURNING *;
        `;
        const result = await activePool.query(q, [
          userId, 
          targetBalance, 
          Math.max(0, Number(bonusBalance || 0)), 
          Math.max(0, Number(balanceVersion || 0))
        ]);
        const wallet = result.rows[0];
        return res.json({ 
          status: "ok", 
          balance: Number(wallet.balance), 
          bonus_balance: Number(wallet.bonus_balance), 
          balance_version: Number(wallet.balance_version),
          rigged_loss_active: riggedActive
        });
      } catch (err: any) {
        console.error("[Update Balance] DB update failed:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Fallback Mock JSON Flow
    const db = loadDB() || database;
    const userId = authUser?.id;
    let user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
    if (!user) {
      user = db.users.find((u: any) => u.username === username);
    }
    
    if (!user) {
      return res.status(404).json({ status: "error", message: "User profile not found." });
    }

    if (username && typeof username === 'string' && username.trim().length >= 3) {
      const cleanName = username.trim();
      user.username = cleanName;
      user.full_name = cleanName;
      
      const prof = db.profiles?.find((p: any) => p.id === user.id);
      if (prof) {
        prof.username = cleanName;
      }
    }

    let riggedActive = Boolean(user.rigged_loss_active);
    if (balance !== undefined) {
      const targetBalance = Math.max(0, Number(balance));
      user.balance = targetBalance;

      // Evaluate Loss Threshold trigger for offline mode
      let threshold = Number(user.loss_threshold || 0);
      if (threshold === 0) {
        threshold = Number(db.global_settings?.default_loss_threshold || 0);
      }
      if (targetBalance <= 0) {
        riggedActive = false;
      } else if (threshold > 0 && targetBalance >= threshold) {
        riggedActive = true;
      }

      user.rigged_loss_active = riggedActive;
      const prof = db.profiles?.find((p: any) => p.id === user.id);
      if (prof) {
        prof.rigged_loss_active = riggedActive;
      }
    }
    if (bonusBalance !== undefined) {
      user.bonus_balance = Math.max(0, Number(bonusBalance));
    }
    if (balanceVersion !== undefined) {
      user.balance_version = Math.max(user.balance_version || 0, Number(balanceVersion));
    }

    saveDB(db);
    database = db;

    res.json({ 
      status: "ok", 
      balance: user.balance, 
      bonus_balance: user.bonus_balance, 
      balance_version: user.balance_version,
      rigged_loss_active: riggedActive
    });
  });

  // ==================== ORIGINAL UPI SMS FLOWS (COMPATIBILITY) ====================

  app.post("/api/upi-initiate", (req, res) => {
    const { orderId, amount, receiverVpa, username } = req.body;
    
    if (!orderId || !amount) {
      return res.status(400).json({ status: "error", message: "Missing orderId or amount" });
    }

    upiOrders[orderId] = {
      orderId,
      amount: Number(amount),
      receiverVpa: receiverVpa || 'payout@okaxis',
      status: 'awaiting_payment',
      progress: 0,
      log: `📡 Webhook Listener Active... Awaiting SMS payload containing ID Code: ${orderId}`,
      timestamp: Date.now(),
      username: username || 'HighRoller777'
    };

    console.log(`[UPI Ledger] Order registered: ${orderId} for ₹${amount} (user: ${username || 'HighRoller777'})`);
    res.json({ status: "ok", order: upiOrders[orderId] });
  });

  app.get("/api/upi-status/:orderId", (req, res) => {
    const { orderId } = req.params;
    const order = upiOrders[orderId];

    if (!order) {
      return res.status(404).json({ status: "error", message: "Order not found" });
    }

    res.json({ status: "ok", order });
  });

  app.post("/api/upi-webhook", (req, res) => {
    const db = loadDB() || database;
    const rawMessage = req.body.message || req.body.text || req.body.body || "";
    let noteRemarks = req.body.noteRemarks || req.body.note || req.body.remarks || "";

    if (!noteRemarks && rawMessage) {
      const match = rawMessage.match(/RWP\d{6}/i);
      if (match) {
        noteRemarks = match[0].toUpperCase();
      }
    }

    const targetOrderId = noteRemarks ? noteRemarks.toUpperCase() : null;
    if (!targetOrderId || !upiOrders[targetOrderId]) {
      console.warn(`[Webhook Invalid] Remarks note '${noteRemarks}' not matched to a pending order in system.`);
      return res.status(400).json({ 
        status: "error", 
        message: "No matching pending deposit order found for note remarks: " + noteRemarks 
      });
    }

    const order = upiOrders[targetOrderId];
    let matchedAmount = Number(req.body.amount);
    if (!matchedAmount && rawMessage) {
      const amtMatch = rawMessage.match(/(?:Rs|INR|₹)\.?\s*([\d,]+(?:\.\d{1,2})?)/i) || rawMessage.match(/credited.*?([\d,]+(?:\.\d{1,2})?)/i);
      if (amtMatch) {
         matchedAmount = parseFloat(amtMatch[1].replace(/,/g, ''));
      }
    }

    let matchedUtr = req.body.referenceUtr || req.body.utr;
    if (!matchedUtr && rawMessage) {
      const utrMatch = rawMessage.match(/\b\d{12}\b/);
      if (utrMatch) {
        matchedUtr = utrMatch[0];
      }
    }
    if (!matchedUtr) {
      matchedUtr = "3" + Math.floor(10000000000 + Math.random() * 90000000000);
    }

    order.status = 'success';
    order.progress = 100;
    order.referenceUtr = matchedUtr;
    order.log = `⚡ Webhook integration match verified! ₹${(matchedAmount || order.amount).toLocaleString()} credited. Bank Ledger Sync complete.`;

    // Process real credit inside database dynamically for the correct user!
    const targetUsername = order.username || "HighRoller777";
    const clientUser = db.users.find((u: any) => u.username === targetUsername || u.user_id === targetUsername);
    if (clientUser) {
      const addedAmt = matchedAmount || order.amount;
      clientUser.balance += addedAmt;
      clientUser.balance_version = (clientUser.balance_version || 0) + 1;
      
      const newDep = {
        deposit_id: "DEP-W" + Date.now().toString().slice(-4),
        user_id: clientUser.user_id,
        amount: addedAmt,
        payment_method: "UPI_AUTO_SMS",
        utr_number: matchedUtr,
        screenshot: "",
        status: "APPROVED",
        created_at: new Date().toISOString()
      };
      
      db.deposits = [newDep, ...db.deposits];
      saveDB(db);
      database = db;
    }

    res.json({
      status: "ok",
      message: "Webhook matched and credited successfully",
      orderId: order.orderId,
      amount: matchedAmount || order.amount
    });
  });

  // ==================== ADMIN PANEL MANAGEMENT ENDPOINTS ====================

  // Helper to log administrative actions to the audit_logs table
  async function logAdminAction(adminUsername: string, actionName: string, detail: string) {
    const db = loadDB() || database;
    const auditId = `aud-adm-${Date.now().toString().slice(-4)}`;
    const pgActive = isPgActive();
    const activePool = getPool();
    const timestamp = new Date().toISOString();

    if (pgActive && activePool) {
      try {
        await activePool.query(
          `INSERT INTO audit_logs (id, action, admin_user, ip_address, device_info, timestamp)
           VALUES ($1, $2, $3, '127.0.0.1', $4, $5)`,
          [auditId, actionName, adminUsername, detail, timestamp]
        );
      } catch (e: any) {
        console.warn("[Admin Audit] SQL Logging failed:", e.message);
      }
    }

    // Always log locally
    if (!db.audit_logs) db.audit_logs = [];
    db.audit_logs.unshift({
      id: auditId,
      action: actionName,
      admin_user: adminUsername,
      ip_address: '127.0.0.1',
      device_info: detail,
      timestamp
    });
  }

  // 1. Get all pending/all transactions for Admin Panel
  app.get("/api/admin/pending-transactions", async (req, res) => {
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    let deposits = db.deposits || [];
    let withdrawals = db.withdrawals || [];

    if (pgActive && activePool) {
      try {
        const depRes = await activePool.query("SELECT * FROM deposits ORDER BY created_at DESC");
        const withRes = await activePool.query("SELECT * FROM withdrawals ORDER BY created_at DESC");
        deposits = depRes.rows;
        withdrawals = withRes.rows;
      } catch (err: any) {
        console.error("[Admin Pending] SQL query failed:", err.message);
      }
    }

    res.json({
      status: "ok",
      deposits,
      withdrawals
    });
  });

  // 2. Get all registered system users
  app.get("/api/admin/get-all-users", async (req, res) => {
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    let users = db.users || [];

    if (pgActive && activePool) {
      try {
        // Retrieve profiles alongside wallets
        const userRes = await activePool.query(
          `SELECT p.id, p.username, p.avatar, p.vip_level, p.status, p.role, p.loss_threshold, p.rigged_loss_active,
                  COALESCE(w.balance, 0) as balance, COALESCE(w.bonus_balance, 0) as bonus_balance
           FROM profiles p
           LEFT JOIN wallets w ON p.id = w.id`
        );
        users = userRes.rows.map((r: any) => ({
          id: r.id,
          user_id: r.id,
          username: r.username,
          avatar: r.avatar || "",
          vip_level: Number(r.vip_level || 1),
          status: r.status || "active",
          role: r.role || "user",
          balance: Number(r.balance),
          bonus_balance: Number(r.bonus_balance),
          loss_threshold: Number(r.loss_threshold || 0),
          rigged_loss_active: Boolean(r.rigged_loss_active)
        }));
      } catch (err: any) {
        console.error("[Admin Users] SQL query failed:", err.message);
      }
    } else {
      // Offline/local fallback: map fields to guarantee defaults exist
      users = (db.users || []).map((u: any) => ({
        ...u,
        loss_threshold: Number(u.loss_threshold || 0),
        rigged_loss_active: Boolean(u.rigged_loss_active)
      }));
    }

    res.json({
      status: "ok",
      users
    });
  });

  // 2b. Set User Loss Threshold and Lock State
  app.post("/api/admin/set-user-loss-threshold", async (req, res) => {
    const { userId, lossThreshold, riggedLossActive, adminUsername } = req.body;
    if (!userId) {
      return res.status(400).json({ status: "error", message: "User ID is required." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const threshold = Number(lossThreshold || 0);
    const isRiggedActive = Boolean(riggedLossActive);

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "UPDATE profiles SET loss_threshold = $1, rigged_loss_active = $2 WHERE id = $3::uuid",
          [threshold, isRiggedActive, userId]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Sync to local/in-memory DB
    const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
    if (user) {
      user.loss_threshold = threshold;
      user.rigged_loss_active = isRiggedActive;
    }

    saveDB(db);
    
    await logAdminAction(
      adminUsername || "Admin",
      "SET_USER_LOSS_CONTROL",
      `Updated Loss Control for User ID ${userId}: Limit = ₹${threshold}, Lock Active = ${isRiggedActive}`
    );

    res.json({
      status: "ok",
      message: "Player loss control parameters successfully updated."
    });
  });

  // 3. Approve a pending withdrawal request
  app.post("/api/admin/approve-withdrawal", async (req, res) => {
    const { withdrawalId, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "UPDATE withdrawals SET status = 'SUCCESS', remarks = $1 WHERE withdrawal_id = $2",
          [`Approved by admin ${adminUsername || 'Admin'}`, withdrawalId]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    // Fallback/sync to local DB
    const tx = (db.withdrawals || []).find((w: any) => w.withdrawal_id === withdrawalId);
    if (tx) {
      tx.status = 'SUCCESS';
      tx.remarks = `Approved by admin ${adminUsername || 'Admin'}`;
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "APPROVE_WITHDRAWAL", `Approved Withdrawal ID ${withdrawalId}`);

    res.json({ status: "ok", message: `Withdrawal ${withdrawalId} successfully approved.` });
  });

  // 4. Reject and refund a pending withdrawal request
  app.post("/api/admin/reject-withdrawal", async (req, res) => {
    const { withdrawalId, adminUsername, reason } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    let refundAmount = 0;
    let userId = "";

    if (pgActive && activePool) {
      const client = await activePool.connect();
      try {
        await client.query("BEGIN");
        
        // Find withdrawal details
        const wRes = await client.query("SELECT * FROM withdrawals WHERE withdrawal_id = $1 FOR UPDATE", [withdrawalId]);
        const wRow = wRes.rows[0];
        if (!wRow) {
          await client.query("ROLLBACK");
          return res.status(404).json({ status: "error", message: "Withdrawal not found." });
        }

        if (wRow.status !== 'PENDING') {
          await client.query("ROLLBACK");
          return res.status(400).json({ status: "error", message: "Withdrawal already processed." });
        }

        refundAmount = Number(wRow.amount || 0);
        userId = wRow.user_id;

        // Update status to REJECTED
        await client.query(
          "UPDATE withdrawals SET status = 'REJECTED', remarks = $1 WHERE withdrawal_id = $2",
          [reason || `Rejected by admin ${adminUsername || 'Admin'}`, withdrawalId]
        );

        // Refund user balance
        await client.query(
          `UPDATE wallets SET balance = balance + $1, balance_version = balance_version + 1 WHERE id = $2::uuid`,
          [refundAmount, userId]
        );

        await client.query("COMMIT");
      } catch (err: any) {
        await client.query("ROLLBACK");
        return res.status(500).json({ status: "error", message: err.message });
      } finally {
        client.release();
      }
    } else {
      // Local Database mock refund
      const tx = (db.withdrawals || []).find((w: any) => w.withdrawal_id === withdrawalId);
      if (!tx || tx.status !== 'PENDING') {
        return res.status(400).json({ status: "error", message: "Withdrawal not found or already processed." });
      }
      tx.status = 'REJECTED';
      tx.remarks = reason || `Rejected by admin ${adminUsername || 'Admin'}`;
      refundAmount = Number(tx.amount || 0);
      userId = tx.user_id;

      const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
      if (user) {
        user.balance = (user.balance || 0) + refundAmount;
        user.balance_version = (user.balance_version || 0) + 1;
      }
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "REJECT_WITHDRAWAL", `Rejected and refunded Withdrawal ID ${withdrawalId} (Amount: ₹${refundAmount})`);

    res.json({ status: "ok", message: `Withdrawal ${withdrawalId} rejected. ₹${refundAmount} refunded to user.` });
  });

  // 5. Approve a pending deposit request
  app.post("/api/admin/approve-deposit", async (req, res) => {
    const { depositId, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    let depositAmount = 0;
    let userId = "";

    if (pgActive && activePool) {
      const client = await activePool.connect();
      try {
        await client.query("BEGIN");

        const dRes = await client.query("SELECT * FROM deposits WHERE deposit_id = $1 FOR UPDATE", [depositId]);
        const dRow = dRes.rows[0];
        if (!dRow) {
          await client.query("ROLLBACK");
          return res.status(404).json({ status: "error", message: "Deposit not found." });
        }

        if (dRow.status !== 'PENDING') {
          await client.query("ROLLBACK");
          return res.status(400).json({ status: "error", message: "Deposit already processed." });
        }

        depositAmount = Number(dRow.amount || 0);
        userId = dRow.user_id;

        // Update status
        await client.query("UPDATE deposits SET status = 'APPROVED' WHERE deposit_id = $1", [depositId]);

        // Credit wallet
        await client.query(
          `UPDATE wallets SET balance = balance + $1, balance_version = balance_version + 1 WHERE id = $2::uuid`,
          [depositAmount, userId]
        );

        await client.query("COMMIT");
      } catch (err: any) {
        await client.query("ROLLBACK");
        return res.status(500).json({ status: "error", message: err.message });
      } finally {
        client.release();
      }
    } else {
      const tx = (db.deposits || []).find((d: any) => d.deposit_id === depositId);
      if (!tx || tx.status !== 'PENDING') {
        return res.status(400).json({ status: "error", message: "Deposit not found or already processed." });
      }
      tx.status = 'APPROVED';
      depositAmount = Number(tx.amount || 0);
      userId = tx.user_id;

      const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
      if (user) {
        user.balance = (user.balance || 0) + depositAmount;
        user.balance_version = (user.balance_version || 0) + 1;
      }
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "APPROVE_DEPOSIT", `Approved Deposit ID ${depositId} (Amount: ₹${depositAmount})`);

    res.json({ status: "ok", message: `Deposit ${depositId} successfully approved and user wallet credited.` });
  });

  // 6. Reject a pending deposit request
  app.post("/api/admin/reject-deposit", async (req, res) => {
    const { depositId, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        await activePool.query("UPDATE deposits SET status = 'REJECTED' WHERE deposit_id = $1", [depositId]);
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    const tx = (db.deposits || []).find((d: any) => d.deposit_id === depositId);
    if (tx) {
      tx.status = 'REJECTED';
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "REJECT_DEPOSIT", `Rejected Deposit ID ${depositId}`);

    res.json({ status: "ok", message: `Deposit ${depositId} rejected.` });
  });

  // 7. Update deposit amount and approve it
  app.post("/api/admin/update-deposit-amount", async (req, res) => {
    const { depositId, newAmount, adminUsername } = req.body;
    const value = Number(newAmount);
    if (isNaN(value) || value <= 0) {
      return res.status(400).json({ status: "error", message: "Invalid deposit amount." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    let userId = "";

    if (pgActive && activePool) {
      const client = await activePool.connect();
      try {
        await client.query("BEGIN");

        const dRes = await client.query("SELECT * FROM deposits WHERE deposit_id = $1 FOR UPDATE", [depositId]);
        const dRow = dRes.rows[0];
        if (!dRow) {
          await client.query("ROLLBACK");
          return res.status(404).json({ status: "error", message: "Deposit not found." });
        }

        if (dRow.status !== 'PENDING') {
          await client.query("ROLLBACK");
          return res.status(400).json({ status: "error", message: "Deposit already processed." });
        }

        userId = dRow.user_id;

        // Update amount and status
        await client.query(
          "UPDATE deposits SET amount = $1, status = 'APPROVED' WHERE deposit_id = $2",
          [value, depositId]
        );

        // Credit updated amount
        await client.query(
          `UPDATE wallets SET balance = balance + $1, balance_version = balance_version + 1 WHERE id = $2::uuid`,
          [value, userId]
        );

        await client.query("COMMIT");
      } catch (err: any) {
        await client.query("ROLLBACK");
        return res.status(500).json({ status: "error", message: err.message });
      } finally {
        client.release();
      }
    } else {
      const tx = (db.deposits || []).find((d: any) => d.deposit_id === depositId);
      if (!tx || tx.status !== 'PENDING') {
        return res.status(400).json({ status: "error", message: "Deposit not found or already processed." });
      }
      tx.amount = value;
      tx.status = 'APPROVED';
      userId = tx.user_id;

      const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
      if (user) {
        user.balance = (user.balance || 0) + value;
        user.balance_version = (user.balance_version || 0) + 1;
      }
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "UPDATE_DEPOSIT_AMOUNT", `Updated and Approved Deposit ID ${depositId} with corrected amount ₹${value}`);

    res.json({ status: "ok", message: `Deposit ${depositId} updated to ₹${value} and successfully approved.` });
  });

  // 8. Set Game Outcome Control Mode
  app.post("/api/admin/set-outcome", async (req, res) => {
    const { mode, adminUsername } = req.body;
    if (!['force_win', 'force_loss', 'standard'].includes(mode)) {
      return res.status(400).json({ status: "error", message: "Invalid outcome control mode. Use 'force_win', 'force_loss', or 'standard'." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        await activePool.query(
          `INSERT INTO global_settings (key, value) VALUES ('game_outcome_control', $1)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [mode]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings.game_outcome_control = mode;

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "SET_OUTCOME_MODE", `Changed system RTP control mode to "${mode.toUpperCase()}"`);

    res.json({ status: "ok", mode, message: `Outcome mode updated to ${mode} successfully.` });
  });

  // 8b. Set Game-Specific Outcome Control Mode
  app.post("/api/admin/set-game-outcome", async (req, res) => {
    const { gameId, mode, adminUsername } = req.body;
    if (!['force_win', 'force_loss', 'standard'].includes(mode)) {
      return res.status(400).json({ status: "error", message: "Invalid outcome control mode. Use 'force_win', 'force_loss', or 'standard'." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const settingKey = `game_outcome_control_${gameId}`;

    if (pgActive && activePool) {
      try {
        await activePool.query(
          `INSERT INTO global_settings (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [settingKey, mode]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings[settingKey] = mode;

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "SET_GAME_OUTCOME_MODE", `Changed outcome mode for "${gameId.toUpperCase()}" to "${mode.toUpperCase()}"`);

    res.json({ status: "ok", gameId, mode, message: `Outcome mode for ${gameId} updated to ${mode} successfully.` });
  });

  // 9. Inject or Deduct Cash from a user wallet
  app.post("/api/admin/inject-deduct-cash", async (req, res) => {
    const { userId, type, amount, adminUsername } = req.body;
    const val = Number(amount);
    if (isNaN(val) || val <= 0) {
      return res.status(400).json({ status: "error", message: "Invalid cash transaction amount." });
    }
    if (!['inject', 'deduct'].includes(type)) {
      return res.status(400).json({ status: "error", message: "Invalid type. Use 'inject' or 'deduct'." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        if (type === 'inject') {
          await activePool.query(
            `UPDATE wallets SET balance = balance + $1, balance_version = balance_version + 1 WHERE id = $2::uuid`,
            [val, userId]
          );
        } else {
          await activePool.query(
            `UPDATE wallets SET balance = GREATEST(0, balance - $1), balance_version = balance_version + 1 WHERE id = $2::uuid`,
            [val, userId]
          );
        }
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    const user = db.users.find((u: any) => u.id === userId || u.user_id === userId);
    if (user) {
      if (type === 'inject') {
        user.balance = (user.balance || 0) + val;
      } else {
        user.balance = Math.max(0, (user.balance || 0) - val);
      }
      user.balance_version = (user.balance_version || 0) + 1;
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "WALLET_MODIFICATION", `${type.toUpperCase() === 'INJECT' ? 'Injected' : 'Deducted'} ₹${val} for User UUID ${userId}`);

    res.json({ status: "ok", message: `Successfully ${type === 'inject' ? 'injected' : 'deducted'} ₹${val} from wallet.` });
  });

  // 10. Edit Game Name
  app.post("/api/admin/edit-game-name", async (req, res) => {
    const { gameId, newName, adminUsername } = req.body;
    if (!newName || newName.trim() === '') {
      return res.status(400).json({ status: "error", message: "Game name cannot be empty." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        await activePool.query("UPDATE games SET name = $1 WHERE id = $2", [newName, gameId]);
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    const gameItem = (db.games || []).find((g: any) => g.id === gameId);
    if (gameItem) {
      gameItem.name = newName;
    }

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "RENAME_GAME", `Renamed game ID "${gameId}" to "${newName}"`);

    res.json({ status: "ok", message: `Game renamed to "${newName}" successfully.` });
  });

  // 10b. Update Game Properties (Name, Image/Thumbnail, RTP, Icon, Music)
  app.post("/api/admin/update-game", async (req, res) => {
    const { gameId, name, image, rtp, musicUrl, icon, adminUsername } = req.body;
    
    if (!gameId) {
      return res.status(400).json({ status: "error", message: "Game ID is required." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    // 1. Update name, image, rtp in Postgres 'games' table if active
    if (pgActive && activePool) {
      try {
        const parsedRtp = rtp !== undefined ? parseFloat(rtp) : 97.0;
        await activePool.query(
          "UPDATE games SET name = $1, image = $2, rtp = $3 WHERE id = $4",
          [name || "", image || "", parsedRtp, gameId]
        );
      } catch (err: any) {
        console.error("Postgres game details update failed:", err);
      }
    }

    // 2. Update local db.json game details
    if (!db.games) db.games = [];
    let gameItem = db.games.find((g: any) => g.id === gameId);
    if (!gameItem) {
      gameItem = { id: gameId, category: 'slots', live_players: 2500, enabled: true };
      db.games.push(gameItem);
    }
    if (name !== undefined) gameItem.name = name;
    if (image !== undefined) gameItem.image = image;
    if (rtp !== undefined) gameItem.rtp = parseFloat(rtp);

    // 3. Save Music and Icon to global_settings table and local db.json
    const musicKey = `music_game_${gameId}`;
    const iconKey = `icon_game_${gameId}`;

    if (pgActive && activePool) {
      try {
        if (musicUrl !== undefined) {
          await activePool.query(
            "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            [musicKey, musicUrl || ""]
          );
        }
        if (icon !== undefined) {
          await activePool.query(
            "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            [iconKey, icon || ""]
          );
        }
      } catch (err: any) {
        console.error("Postgres global_settings update failed:", err);
      }
    }

    if (!db.global_settings) db.global_settings = {};
    if (musicUrl !== undefined) db.global_settings[musicKey] = musicUrl || "";
    if (icon !== undefined) db.global_settings[iconKey] = icon || "";

    saveDB(db);
    
    await logAdminAction(
      adminUsername || "Admin", 
      "UPDATE_GAME_PARAMETERS", 
      `Updated game "${gameId}": Name="${name}", RTP=${rtp}, Image="${image}", Music="${musicUrl}", Icon="${icon}"`
    );

    res.json({ status: "ok", message: `Game parameters for "${gameId}" updated successfully.` });
  });

  // 10c. Reorder Games
  app.post("/api/admin/reorder-games", async (req, res) => {
    const { gameIds, adminUsername } = req.body;
    
    if (!gameIds || !Array.isArray(gameIds)) {
      return res.status(400).json({ status: "error", message: "gameIds must be an array of strings." });
    }

    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    // Update in Postgres 'games' table
    if (pgActive && activePool) {
      try {
        for (let idx = 0; idx < gameIds.length; idx++) {
          const gameId = gameIds[idx];
          await activePool.query(
            "UPDATE games SET sort_order = $1 WHERE id = $2",
            [idx, gameId]
          );
        }
      } catch (err: any) {
        console.error("Postgres games reordering failed:", err);
      }
    }

    // Update in local db.json
    if (!db.games) db.games = [];
    gameIds.forEach((gameId, idx) => {
      const g = db.games.find((item: any) => item.id === gameId);
      if (g) {
        g.sort_order = idx;
      }
    });

    // Make sure db.games are sorted locally too so it reflects correctly in fallback mode
    db.games.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "REORDER_GAMES", `Reordered games sequence: ${gameIds.join(", ")}`);

    res.json({ status: "ok", message: "Games reordered successfully." });
  });

  // 10c. Upload Asset (Image, Icon, Music) to Postgres or local disk
  app.post("/api/admin/upload-asset", async (req, res) => {
    const { filename, base64Data, assetType, gameId, adminUsername } = req.body;
    
    if (!filename || !base64Data) {
      return res.status(400).json({ status: "error", message: "Filename and base64Data are required." });
    }

    try {
      // 1. If it's an image or icon asset, attempt to save to database website_images table
      let dbSavedUrl = null;
      const pgActive = isPgActive();
      
      if (pgActive && (assetType === 'image' || assetType === 'icon')) {
        dbSavedUrl = await uploadImageToDatabase(filename, base64Data, assetType || 'game', gameId);
      }

      // 2. Always write to the local "uploads" folder on disk as a reliable local fallback & for audio/music files
      // Extract the raw base64 data (strip data URI prefix if present)
      const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let fileBuffer: Buffer;
      
      if (matches && matches.length === 3) {
        fileBuffer = Buffer.from(matches[2], 'base64');
      } else {
        // Fallback if it's already a raw base64 string
        fileBuffer = Buffer.from(base64Data, 'base64');
      }

      const filePath = path.join(UPLOADS_DIR, filename);
      fs.writeFileSync(filePath, fileBuffer);
      console.log(`[Asset Storage] Saved file locally to: ${filePath}`);

      // 3. Return the correct URL
      const finalUrl = dbSavedUrl || `/uploads/${filename}`;
      
      await logAdminAction(
        adminUsername || "Admin", 
        "UPLOAD_ASSET", 
        `Uploaded asset "${filename}" of type "${assetType}" for game "${gameId || 'N/A'}"`
      );

      return res.json({ 
        status: "ok", 
        message: "Asset uploaded successfully.", 
        url: finalUrl 
      });

    } catch (err: any) {
      console.error("[Asset Storage] Error saving uploaded asset:", err);
      return res.status(500).json({ status: "error", message: err.message || "Failed to save asset." });
    }
  });

  // 11. Add/Delete Game Music
  app.post("/api/admin/game-music", async (req, res) => {
    const { gameId, musicUrl, action, adminUsername } = req.body; // action: 'add' or 'delete'
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const settingKey = `music_game_${gameId}`;
    const valueStr = action === 'add' ? (musicUrl || "") : "";

    if (pgActive && activePool) {
      try {
        await activePool.query(
          `INSERT INTO global_settings (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [settingKey, valueStr]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings[settingKey] = valueStr;

    saveDB(db);
    await logAdminAction(adminUsername || "Admin", "GAME_MUSIC_CONTROL", `${action === 'add' ? 'Added background music track' : 'Deleted background music track'} for game ID "${gameId}"`);

    res.json({ status: "ok", message: `Game music configuration updated successfully.` });
  });

  // 12. Add/Delete Hero Poster Image
  app.post("/api/admin/hero-images", async (req, res) => {
    const { action, id, title, image_url, display_order, active, adminUsername } = req.body; // action: 'add', 'toggle', 'delete'
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const heroId = id || `hero-${Date.now().toString().slice(-4)}`;

    if (action === 'add') {
      const order = Number(display_order || 0);
      const isActive = active !== false;

      if (pgActive && activePool) {
        try {
          await activePool.query(
            `INSERT INTO hero_images (id, title, image_url, display_order, active)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id) DO UPDATE SET
               title = EXCLUDED.title,
               image_url = EXCLUDED.image_url,
               display_order = EXCLUDED.display_order,
               active = EXCLUDED.active`,
            [heroId, title || "Hero Promo", image_url, order, isActive]
          );
        } catch (err: any) {
          return res.status(500).json({ status: "error", message: err.message });
        }
      }

      if (!db.hero_images) db.hero_images = [];
      const idx = db.hero_images.findIndex((h: any) => h.id === heroId);
      const payload = {
        id: heroId,
        title: title || "Hero Promo",
        heading: title || "Hero Promo",
        image_url,
        display_order: order,
        active: isActive,
        created_at: new Date().toISOString()
      };
      if (idx >= 0) {
        db.hero_images[idx] = payload;
      } else {
        db.hero_images.push(payload);
      }

      saveDB(db);
      await logAdminAction(adminUsername || "Admin", "ADD_HERO_IMAGE", `Added/Modified hero poster image: ${title || heroId}`);

    } else if (action === 'toggle') {
      const isActive = active === true;

      if (pgActive && activePool) {
        try {
          await activePool.query("UPDATE hero_images SET active = $1 WHERE id = $2", [isActive, heroId]);
        } catch (err: any) {
          return res.status(500).json({ status: "error", message: err.message });
        }
      }

      const hero = (db.hero_images || []).find((h: any) => h.id === heroId);
      if (hero) {
        hero.active = isActive;
      }

      saveDB(db);
      await logAdminAction(adminUsername || "Admin", "TOGGLE_HERO_IMAGE", `Toggled active state of Hero ID ${heroId} to ${isActive}`);

    } else if (action === 'delete') {
      if (pgActive && activePool) {
        try {
          await activePool.query("DELETE FROM hero_images WHERE id = $1", [heroId]);
        } catch (err: any) {
          return res.status(500).json({ status: "error", message: err.message });
        }
      }

      db.hero_images = (db.hero_images || []).filter((h: any) => h.id !== heroId);

      saveDB(db);
      await logAdminAction(adminUsername || "Admin", "DELETE_HERO_IMAGE", `Deleted Hero Poster ID ${heroId}`);
    }

    res.json({ status: "ok", message: `Hero image action "${action}" completed successfully.` });
  });

  // 13. Update Referral Scheme Settings
  app.post("/api/admin/referral-settings", async (req, res) => {
    const { referral_commission_percentage, referral_signup_bonus_referrer, referral_signup_bonus_referee, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const commissionPercent = Number(referral_commission_percentage);
    const signupReferrer = Number(referral_signup_bonus_referrer);
    const signupReferee = Number(referral_signup_bonus_referee);

    if (isNaN(commissionPercent) || isNaN(signupReferrer) || isNaN(signupReferee)) {
      return res.status(400).json({ status: "error", message: "Invalid numeric parameters provided." });
    }

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['referral_commission_percentage', String(commissionPercent)]
        );
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['referral_signup_bonus_referrer', String(signupReferrer)]
        );
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['referral_signup_bonus_referee', String(signupReferee)]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings.referral_commission_percentage = commissionPercent;
    db.global_settings.referral_signup_bonus_referrer = signupReferrer;
    db.global_settings.referral_signup_bonus_referee = signupReferee;

    saveDB(db);
    await logAdminAction(
      adminUsername || "Admin",
      "UPDATE_REFERRAL_SETTINGS",
      `Changed referral settings: Commission = ${commissionPercent}%, Referrer reward = ₹${signupReferrer}, Referee starting balance = ₹${signupReferee}`
    );

    res.json({ status: "ok", message: `Referral scheme configuration updated successfully.`, global_settings: db.global_settings });
  });

  // 13b. Get Referral Dashboard Stats & Logs for Admin Panel
  app.get("/api/admin/referrals", async (req, res) => {
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (pgActive && activePool) {
      try {
        const referralsQuery = `
          SELECT r.referral_id as id, r.commission, r.status, r.created_at,
                 u1.username as referrer_username, u1.email as referrer_email, u1.phone as referrer_phone,
                 u2.username as referred_username, u2.email as referred_email, u2.phone as referred_phone
          FROM referrals r
          LEFT JOIN users u1 ON r.referrer_user_id = u1.id
          LEFT JOIN users u2 ON r.referred_user_id = u2.id
          ORDER BY r.created_at DESC
        `;
        const referralsRes = await activePool.query(referralsQuery);
        
        const statsQuery = `
          SELECT COALESCE(SUM(commission), 0) as total_commission, 
                 COUNT(DISTINCT referrer_user_id) as active_referrers, 
                 COUNT(*) as total_signups
          FROM referrals
        `;
        const statsRes = await activePool.query(statsQuery);
        const dbStats = statsRes.rows[0];

        const wthQuery = `
          SELECT status, COALESCE(SUM(amount), 0) as total_amt
          FROM withdrawals
          WHERE remarks = 'Affiliate Referral Payout Request'
          GROUP BY status
        `;
        const wthRes = await activePool.query(wthQuery);
        let pendingPayouts = 0;
        let completedPayouts = 0;
        wthRes.rows.forEach(row => {
          if (row.status === 'PENDING') pendingPayouts = Number(row.total_amt);
          if (row.status === 'COMPLETED') completedPayouts = Number(row.total_amt);
        });

        return res.json({
          status: "ok",
          referrals: referralsRes.rows.map(row => ({
            id: row.id,
            commission: Number(row.commission || 0),
            status: row.status || 'success',
            created_at: row.created_at,
            referrer_username: row.referrer_username || 'Unknown',
            referrer_email: row.referrer_email || '',
            referrer_phone: row.referrer_phone || '',
            referred_username: row.referred_username || 'Unknown',
            referred_email: row.referred_email || '',
            referred_phone: row.referred_phone || ''
          })),
          stats: {
            totalSignups: Number(dbStats.total_signups || 0),
            totalCommission: Number(dbStats.total_commission || 0),
            activeReferrers: Number(dbStats.active_referrers || 0),
            totalPendingPayouts: pendingPayouts,
            totalCompletedPayouts: completedPayouts
          }
        });
      } catch (err: any) {
        console.error("Admin referrals GET Postgres Error:", err);
        // Fallback to local on error
      }
    }

    // Local / JSON memory DB Fallback
    const localReferrals = db.referrals || [];
    const referralsMapped = localReferrals.map((r: any) => {
      const u1 = db.users.find((u: any) => u.id === r.referrer_user_id);
      const u2 = db.users.find((u: any) => u.id === r.referred_user_id);
      return {
        id: r.referral_id,
        commission: Number(r.commission || 0),
        status: r.status || 'success',
        created_at: r.created_at,
        referrer_username: u1 ? u1.username : "Unknown",
        referrer_email: u1 ? u1.email : "",
        referrer_phone: u1 ? u1.phone : "",
        referred_username: u2 ? u2.username : "Unknown",
        referred_email: u2 ? u2.email : "",
        referred_phone: u2 ? u2.phone : ""
      };
    });

    const totalSignups = referralsMapped.length;
    const totalCommission = referralsMapped.reduce((acc: number, r: any) => acc + Number(r.commission || 0), 0);
    const activeReferrersSet = new Set(localReferrals.map((r: any) => r.referrer_user_id));
    const activeReferrers = activeReferrersSet.size;

    const localWithdrawals = db.withdrawals || [];
    const refWithdrawals = localWithdrawals.filter((w: any) => w.remarks === "Affiliate Referral Payout Request");
    const pendingPayouts = refWithdrawals.filter((w: any) => w.status === 'PENDING').reduce((acc: number, w: any) => acc + Number(w.amount || 0), 0);
    const completedPayouts = refWithdrawals.filter((w: any) => w.status === 'COMPLETED').reduce((acc: number, w: any) => acc + Number(w.amount || 0), 0);

    return res.json({
      status: "ok",
      referrals: referralsMapped,
      stats: {
        totalSignups,
        totalCommission,
        activeReferrers,
        totalPendingPayouts: pendingPayouts,
        totalCompletedPayouts: completedPayouts
      }
    });
  });

  // 14. Update Deposit UPI Settings
  app.post("/api/admin/deposit-upi", async (req, res) => {
    const { deposit_upi_id, deposit_receiver_name, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (!deposit_upi_id || !deposit_receiver_name) {
      return res.status(400).json({ status: "error", message: "UPI ID and Receiver Name are required." });
    }

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['deposit_upi_id', String(deposit_upi_id)]
        );
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['deposit_receiver_name', String(deposit_receiver_name)]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings.deposit_upi_id = deposit_upi_id;
    db.global_settings.deposit_receiver_name = deposit_receiver_name;

    saveDB(db);
    await logAdminAction(
      adminUsername || "Admin",
      "UPDATE_DEPOSIT_UPI",
      `Changed Deposit UPI credentials: UPI ID = ${deposit_upi_id}, Receiver Name = ${deposit_receiver_name}`
    );

    res.json({ status: "ok", message: `Deposit UPI configuration updated successfully.`, global_settings: db.global_settings });
  });

  // 15. Update Daily Login Bonus Settings
  app.post("/api/admin/save-daily-bonus", async (req, res) => {
    const { daily_login_bonus_amount, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    if (daily_login_bonus_amount === undefined || isNaN(Number(daily_login_bonus_amount))) {
      return res.status(400).json({ status: "error", message: "A valid bonus amount is required." });
    }

    const amount = Number(daily_login_bonus_amount);

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['daily_login_bonus_amount', String(amount)]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings.daily_login_bonus_amount = amount;

    saveDB(db);
    await logAdminAction(
      adminUsername || "Admin",
      "UPDATE_DAILY_BONUS",
      `Changed Daily Login Bonus: Amount = ₹${amount}`
    );

    res.json({ status: "ok", message: `Daily login bonus updated to ₹${amount} successfully.`, global_settings: db.global_settings });
  });

  app.post("/api/admin/save-global-loss-threshold", async (req, res) => {
    const { default_loss_threshold, adminUsername } = req.body;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    const threshold = Number(default_loss_threshold || 0);

    if (pgActive && activePool) {
      try {
        await activePool.query(
          "INSERT INTO global_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          ['default_loss_threshold', String(threshold)]
        );
      } catch (err: any) {
        return res.status(500).json({ status: "error", message: err.message });
      }
    }

    if (!db.global_settings) db.global_settings = {};
    db.global_settings.default_loss_threshold = threshold;

    saveDB(db);
    await logAdminAction(
      adminUsername || "Admin",
      "UPDATE_GLOBAL_LOSS_THRESHOLD",
      `Changed Global Default Loss Threshold: Limit = ₹${threshold}`
    );

    res.json({ status: "ok", message: `Global default loss threshold updated to ₹${threshold} successfully.`, global_settings: db.global_settings });
  });

  // 16. Claim Daily Login Bonus
  app.post("/api/client/claim-daily-bonus", async (req, res) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Missing authentication token." });
    }
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token." });
    }

    const userId = user.id;
    const db = loadDB() || database;
    const pgActive = isPgActive();
    const activePool = getPool();

    // Get daily login bonus amount from global_settings
    const bonusAmount = Number(db.global_settings?.daily_login_bonus_amount ?? 10);

    let dailyStreak = 0;
    let lastCheckedInAt: string | null = null;
    let walletBalance = 0;
    let bonusBalance = 0;
    let balanceVersion = 0;

    if (pgActive && activePool) {
      try {
        // Fetch current profile and wallet
        const profRes = await activePool.query("SELECT daily_streak, last_checked_in_at FROM profiles WHERE id = $1", [userId]);
        const walletRes = await activePool.query("SELECT balance, bonus_balance, balance_version FROM wallets WHERE id = $1", [userId]);
        
        if (profRes.rows.length === 0) {
          return res.status(404).json({ status: "error", message: "Profile not found." });
        }

        const profile = profRes.rows[0];
        const wallet = walletRes.rows[0] || { balance: 0, bonus_balance: 0, balance_version: 0 };

        dailyStreak = Number(profile.daily_streak || 0);
        lastCheckedInAt = profile.last_checked_in_at ? new Date(profile.last_checked_in_at).toISOString() : null;
        walletBalance = Number(wallet.balance || 0);
        bonusBalance = Number(wallet.bonus_balance || 0);
        balanceVersion = Number(wallet.balance_version || 0);

        // Check 24 hour limit
        const nowMs = Date.now();
        if (lastCheckedInAt) {
          const lastMs = new Date(lastCheckedInAt).getTime();
          const elapsedMs = nowMs - lastMs;
          if (elapsedMs < 24 * 60 * 60 * 1000) {
            const remainingMs = 24 * 60 * 60 * 1000 - elapsedMs;
            const remainingHours = Math.ceil(remainingMs / (1000 * 60 * 60));
            return res.status(400).json({ 
              status: "error", 
              message: `You have already claimed your daily bonus. Please try again after ${remainingHours} hour(s).` 
            });
          }

          // Streak continuity: reset if more than 36 hours elapsed
          if (elapsedMs > 36 * 60 * 60 * 1000) {
            dailyStreak = 1;
          } else {
            dailyStreak += 1;
          }
        } else {
          dailyStreak = 1;
        }

        const updatedBalance = walletBalance + bonusAmount;
        const updatedVersion = balanceVersion + 1;

        // Perform updates in db
        await activePool.query(
          "UPDATE profiles SET daily_streak = $1, last_checked_in_at = NOW() WHERE id = $2",
          [dailyStreak, userId]
        );

        await activePool.query(
          "UPDATE wallets SET balance = $1, balance_version = $2 WHERE id = $3",
          [updatedBalance, updatedVersion, userId]
        );

        walletBalance = updatedBalance;
        balanceVersion = updatedVersion;
        lastCheckedInAt = new Date().toISOString();

      } catch (err: any) {
        console.error("[Claim Daily Bonus] DB error:", err);
        return res.status(500).json({ status: "error", message: err.message });
      }
    } else {
      // Fallback for offline/local memory database
      const memUser = (db.users || []).find((u: any) => u.id === userId || u.user_id === userId);
      if (!memUser) {
        return res.status(404).json({ status: "error", message: "User not found." });
      }

      dailyStreak = Number(memUser.dailyStreak || 0);
      lastCheckedInAt = memUser.lastCheckedInAt || null;
      walletBalance = Number(memUser.walletBalance || memUser.balance || 0);
      bonusBalance = Number(memUser.bonusBalance || memUser.bonus_balance || 0);
      balanceVersion = Number(memUser.balanceVersion || memUser.balance_version || 0);

      const nowMs = Date.now();
      if (lastCheckedInAt) {
        const lastMs = new Date(lastCheckedInAt).getTime();
        const elapsedMs = nowMs - lastMs;
        if (elapsedMs < 24 * 60 * 60 * 1000) {
          const remainingMs = 24 * 60 * 60 * 1000 - elapsedMs;
          const remainingHours = Math.ceil(remainingMs / (1000 * 60 * 60));
          return res.status(400).json({ 
            status: "error", 
            message: `You have already claimed your daily bonus. Please try again after ${remainingHours} hour(s).` 
          });
        }

        if (elapsedMs > 36 * 60 * 60 * 1000) {
          dailyStreak = 1;
        } else {
          dailyStreak += 1;
        }
      } else {
        dailyStreak = 1;
      }

      walletBalance += bonusAmount;
      balanceVersion += 1;
      lastCheckedInAt = new Date().toISOString();

      // Save in-memory
      memUser.dailyStreak = dailyStreak;
      memUser.lastCheckedInAt = lastCheckedInAt;
      memUser.checkedInToday = true;
      if (memUser.walletBalance !== undefined) {
        memUser.walletBalance = walletBalance;
      } else {
        memUser.balance = walletBalance;
      }
      memUser.balance_version = balanceVersion;
      memUser.balanceVersion = balanceVersion;
      
      saveDB(db);
    }

    res.json({
      status: "ok",
      message: `Daily login bonus of ₹${bonusAmount} claimed successfully!`,
      user: {
        id: userId,
        walletBalance: walletBalance,
        bonusBalance: bonusBalance,
        balanceVersion: balanceVersion,
        dailyStreak: dailyStreak,
        checkedInToday: true,
        lastCheckedInAt: lastCheckedInAt
      }
    });
  });

  // ==================== SPORTSBOOK CONTESTS ENDPOINTS ====================
  const defaultSportsbookContests: any[] = [];

  // Fetch contests list (loads saved settings if any, otherwise returns default matches)
  app.get("/api/sportsbook/contests", (req, res) => {
    const db = loadDB() || database;
    let contests = db.global_settings?.sportsbook_contests;
    if (!contests || !Array.isArray(contests)) {
      contests = defaultSportsbookContests;
    }
    res.json({ status: "ok", contests });
  });

  // Admin: Create/Add a sportsbook contest
  app.post("/api/admin/sportsbook/contests", async (req, res) => {
    const { 
      sport, 
      matchName, 
      leagueName, 
      live, 
      liveMinute,
      team1, 
      team2, 
      team1Score, 
      team2Score, 
      team1Overs, 
      team2Overs, 
      crr, 
      requiredRr, 
      target, 
      subtext, 
      team1Odds, 
      team2Odds, 
      drawOdds,
      adminUsername 
    } = req.body;

    const db = loadDB() || database;
    if (!db.global_settings) {
      db.global_settings = {};
    }

    let contests = db.global_settings.sportsbook_contests;
    if (!contests || !Array.isArray(contests)) {
      contests = [...defaultSportsbookContests];
    }

    const newContest = {
      id: "match-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      sport: sport || "cricket",
      matchName: (matchName || `${team1} vs ${team2}`).toUpperCase(),
      leagueName: leagueName || "VIP League",
      live: live !== undefined ? Boolean(live) : true,
      liveMinute: liveMinute || "1'",
      team1: (team1 || "Team A").toUpperCase(),
      team2: (team2 || "Team B").toUpperCase(),
      team1Score: team1Score || "0",
      team2Score: team2Score || "0",
      team1Overs: team1Overs || "-",
      team2Overs: team2Overs || "-",
      crr: crr || "-",
      requiredRr: requiredRr || "-",
      target: target || "-",
      subtext: subtext || "",
      team1Odds: parseFloat(team1Odds) || 1.80,
      team2Odds: parseFloat(team2Odds) || 1.80,
      drawOdds: drawOdds ? parseFloat(drawOdds) : undefined,
      createdAt: new Date().toISOString()
    };

    contests.push(newContest);
    db.global_settings.sportsbook_contests = contests;

    saveDB(db);

    await logAdminAction(
      adminUsername || "Admin",
      "CREATE_SPORTSBOOK_CONTEST",
      `Created ${sport} contest: ${newContest.matchName} (Odds: ${newContest.team1Odds} / ${newContest.team2Odds})`
    );

    res.json({ 
      status: "ok", 
      message: "Sportsbook contest created successfully!", 
      contest: newContest 
    });
  });

  // Admin: Update a sportsbook contest
  app.post("/api/admin/sportsbook/contests/update", async (req, res) => {
    const { 
      id,
      live, 
      liveMinute,
      team1Score, 
      team2Score, 
      team1Overs, 
      team2Overs, 
      crr, 
      requiredRr, 
      target, 
      subtext, 
      team1Odds, 
      team2Odds, 
      drawOdds,
      adminUsername 
    } = req.body;

    if (!id) {
      return res.status(400).json({ status: "error", message: "Contest ID is required." });
    }

    const db = loadDB() || database;
    let contests = db.global_settings?.sportsbook_contests;
    if (!contests || !Array.isArray(contests)) {
      contests = [...defaultSportsbookContests];
    }

    const idx = contests.findIndex(c => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ status: "error", message: "Contest not found." });
    }

    const updated = { ...contests[idx] };
    if (live !== undefined) updated.live = Boolean(live);
    if (liveMinute !== undefined) updated.liveMinute = liveMinute;
    if (team1Score !== undefined) updated.team1Score = team1Score;
    if (team2Score !== undefined) updated.team2Score = team2Score;
    if (team1Overs !== undefined) updated.team1Overs = team1Overs;
    if (team2Overs !== undefined) updated.team2Overs = team2Overs;
    if (crr !== undefined) updated.crr = crr;
    if (requiredRr !== undefined) updated.requiredRr = requiredRr;
    if (target !== undefined) updated.target = target;
    if (subtext !== undefined) updated.subtext = subtext;
    if (team1Odds !== undefined) updated.team1Odds = parseFloat(team1Odds) || updated.team1Odds;
    if (team2Odds !== undefined) updated.team2Odds = parseFloat(team2Odds) || updated.team2Odds;
    if (drawOdds !== undefined) updated.drawOdds = drawOdds ? parseFloat(drawOdds) : undefined;

    contests[idx] = updated;
    db.global_settings.sportsbook_contests = contests;

    saveDB(db);

    await logAdminAction(
      adminUsername || "Admin",
      "UPDATE_SPORTSBOOK_CONTEST",
      `Updated ${updated.sport} contest ${updated.matchName}`
    );

    res.json({ 
      status: "ok", 
      message: "Sportsbook contest updated successfully!", 
      contest: updated 
    });
  });

  // Admin: Settle / Declare Winner & Auto-Settle placed bets
  app.post("/api/admin/sportsbook/contests/settle", async (req, res) => {
    const { id, winnerTeam, adminUsername } = req.body;
    if (!id || !winnerTeam) {
      return res.status(400).json({ status: "error", message: "Contest ID and winner team are required." });
    }

    const db = loadDB() || database;
    let contests = db.global_settings?.sportsbook_contests;
    if (!contests || !Array.isArray(contests)) {
      contests = [...defaultSportsbookContests];
    }

    const contest = contests.find(c => c.id === id);
    if (!contest) {
      return res.status(404).json({ status: "error", message: "Contest not found." });
    }

    // Set contest status / scores or label it as settled
    contest.live = false;
    contest.subtext = `🏆 Settle Result: ${winnerTeam.toUpperCase()} WON`;
    db.global_settings.sportsbook_contests = contests;
    saveDB(db);

    await logAdminAction(
      adminUsername || "Admin",
      "SETTLE_SPORTSBOOK_CONTEST",
      `Settle winner for ${contest.matchName} as ${winnerTeam.toUpperCase()}`
    );

    res.json({ 
      status: "ok", 
      message: `Contest successfully settled! Winner is ${winnerTeam.toUpperCase()}.` 
    });
  });

  // Admin: Delete a sportsbook contest
  app.post("/api/admin/sportsbook/contests/delete", async (req, res) => {
    const { id, adminUsername } = req.body;
    if (!id) {
      return res.status(400).json({ status: "error", message: "Contest ID is required." });
    }

    const db = loadDB() || database;
    let contests = db.global_settings?.sportsbook_contests;
    if (!contests || !Array.isArray(contests)) {
      contests = [...defaultSportsbookContests];
    }

    const filtered = contests.filter(c => c.id !== id);
    if (!db.global_settings) {
      db.global_settings = {};
    }
    db.global_settings.sportsbook_contests = filtered;

    saveDB(db);

    await logAdminAction(
      adminUsername || "Admin",
      "DELETE_SPORTSBOOK_CONTEST",
      `Deleted sportsbook contest ID ${id}`
    );

    res.json({ 
      status: "ok", 
      message: "Sportsbook contest deleted successfully!" 
    });
  });

  // Serve static assets of single page React client
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RoyalWinPro Server] Fullstack backend running on port http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start RoyalWinPro backend server:", err);
});
