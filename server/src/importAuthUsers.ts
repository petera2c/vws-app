import { readFileSync } from "fs";
import { connectMongo, getDb } from "./mongo";
import { ensureAuthIndexes, type AuthAccount } from "./authUsers";

type ExportedUser = {
  localId?: string;
  email?: string;
  emailVerified?: boolean;
  passwordHash?: string;
  salt?: string;
  displayName?: string;
  createdAt?: string;
};

const loadEnv = () => {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    process.loadEnvFile?.("../.env.local");
  }
};

const start = async () => {
  loadEnv();
  await connectMongo();
  await ensureAuthIndexes();

  const file = process.argv[2] || "/tmp/vws-users.json";
  const parsed = JSON.parse(readFileSync(file, "utf8"));
  const users: ExportedUser[] = Array.isArray(parsed.users) ? parsed.users : [];
  const seenEmails = new Set<string>();
  const accounts: AuthAccount[] = [];
  let skipped = 0;

  for (const user of users) {
    if (!user.localId || !user.email) {
      skipped++;
      continue;
    }
    const email = user.email.trim().toLowerCase();
    if (seenEmails.has(email)) {
      skipped++;
      continue;
    }
    seenEmails.add(email);
    accounts.push({
      _id: user.localId,
      email,
      emailVerified: Boolean(user.emailVerified),
      displayName: user.displayName || "",
      firebasePasswordHash: user.passwordHash || undefined,
      firebaseSalt: typeof user.salt === "string" ? user.salt : undefined,
      createdAt: Number(user.createdAt) || Date.now(),
    });
  }

  if (accounts.length) {
    await getDb()
      .collection<AuthAccount>("auth_users")
      .bulkWrite(
        accounts.map((account) => ({
          updateOne: {
            filter: { _id: account._id },
            update: { $setOnInsert: account },
            upsert: true,
          },
        })),
        { ordered: false }
      );
  }

  console.log("imported", accounts.length, "skipped", skipped);
  process.exit(0);
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
