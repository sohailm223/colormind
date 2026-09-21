import crypto from "crypto";

const algorithm = "aes-256-gcm";

function getVaultKey() {
  const secret = process.env.PASSWORD_VAULT_SECRET;
  if (!secret) {
    throw new Error("PASSWORD_VAULT_SECRET is not configured");
  }

  if (/^[a-f0-9]{64}$/i.test(secret)) {
    return Buffer.from(secret, "hex");
  }

  try {
    const decoded = Buffer.from(secret, "base64");
    if (decoded.length === 32) return decoded;
  } catch {
    // Fall back to hashing below.
  }

  return crypto.createHash("sha256").update(secret).digest();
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

export function decryptPassword({ encryptedPassword, iv, authTag }) {
  const decipher = crypto.createDecipheriv(algorithm, getVaultKey(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(authTag, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedPassword, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
