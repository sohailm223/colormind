import crypto from "crypto";

const algorithm = "aes-256-gcm";

/* A short passphrase needs to be expensive to guess, so it goes through scrypt
   with a fixed application salt. The legacy SHA-256 derivation is still tried
   when decrypting, so rows written before this change keep working. */
const KDF_INFO = "colormind-vault-v1";
const LEGACY = "colormind-vault-legacy";

function keyFromPassphrase(secret) {
  return crypto.scryptSync(secret, KDF_INFO, 32);
}

function legacyKey(secret) {
  return crypto.createHash("sha256").update(secret).digest();
}

function getVaultKey() {
  const secret = process.env.PASSWORD_VAULT_SECRET;
  if (!secret) {
    throw new Error("PASSWORD_VAULT_SECRET is not configured");
  }

  /* Real key material is used as-is: 64 hex chars or 32 base64 bytes. */
  if (/^[a-f0-9]{64}$/i.test(secret)) {
    return Buffer.from(secret, "hex");
  }

  const decoded = Buffer.from(secret, "base64");
  if (decoded.length === 32) return decoded;

  return keyFromPassphrase(secret);
}

function getLegacyVaultKey() {
  const secret = process.env.PASSWORD_VAULT_SECRET;
  if (!secret) return null;

  return legacyKey(secret);
}

/*
 * Both derivations, most likely first, so an item written before the scrypt
 * change still decrypts. The legacy path disappears once every row has been
 * re-encrypted.
 */
const candidateKeys = () => {
  const secret = process.env.PASSWORD_VAULT_SECRET;
  if (!secret) throw new Error("PASSWORD_VAULT_SECRET is not configured");

  const modern = getVaultKey();
  const legacy = getLegacyVaultKey();
  const keys = [modern];

  if (legacy && !legacy.equals(modern)) keys.push(legacy);

  return keys;
};

function decryptWith(key, { encryptedPassword, iv, authTag }) {
  const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(authTag, "base64"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedPassword, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

export function encryptPassword(password) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, getVaultKey(), iv);
  const encrypted = Buffer.concat([cipher.update(password, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedPassword: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

export function decryptPassword(payload) {
  let lastError;

  for (const key of candidateKeys()) {
    try {
      return decryptWith(key, payload);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Could not decrypt this password.");
}
