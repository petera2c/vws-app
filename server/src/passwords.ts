import {
  createCipheriv,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  type ScryptOptions,
} from "crypto";

const scrypt = (
  password: string,
  salt: string | Buffer,
  keylen: number,
  options?: ScryptOptions
) =>
  new Promise<Buffer>((resolve, reject) => {
    const done = (error: Error | null, derived: Buffer) => {
      if (error) reject(error);
      else resolve(derived);
    };
    if (options) scryptCallback(password, salt, keylen, options, done);
    else scryptCallback(password, salt, keylen, done);
  });

const decodeBase64 = (value: string) =>
  Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64");

const firebaseHash = (password: string, salt: string) => {
  const signerKey = process.env.FIREBASE_HASH_SIGNER_KEY;
  const saltSeparator = process.env.FIREBASE_HASH_SALT_SEPARATOR;
  const rounds = Number(process.env.FIREBASE_HASH_ROUNDS);
  const memCost = Number(process.env.FIREBASE_HASH_MEM_COST);
  if (!signerKey || !saltSeparator || !rounds || !memCost) return;

  const saltBytes = Buffer.concat([decodeBase64(salt), decodeBase64(saltSeparator)]);
  return scrypt(password, saltBytes, 32, {
    N: 2 ** memCost,
    r: rounds,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  }).then((derived) => {
    if (!Buffer.isBuffer(derived)) return;
    const cipher = createCipheriv("aes-256-ctr", derived, Buffer.alloc(16, 0));
    return Buffer.concat([cipher.update(decodeBase64(signerKey)), cipher.final()]);
  });
};

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString("base64");
  const derived = await scrypt(password, salt, 32);
  if (!Buffer.isBuffer(derived)) throw new Error("Could not hash password");
  return `scrypt$${salt}$${derived.toString("base64")}`;
};

export const verifyLocalPassword = async (password: string, stored: string) => {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const derived = await scrypt(password, salt, 32);
  if (!Buffer.isBuffer(derived)) return false;
  const expected = decodeBase64(hash);
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
};

export const verifyFirebasePassword = async (
  password: string,
  passwordHash: string,
  salt: string
) => {
  const hashed = await firebaseHash(password, salt);
  if (!hashed) return false;
  const expected = decodeBase64(passwordHash);
  if (hashed.length !== expected.length) return false;
  return timingSafeEqual(hashed, expected);
};
