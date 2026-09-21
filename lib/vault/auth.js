import { auth } from "@clerk/nextjs/server";

export async function getVaultUserId() {
  try {
    const { userId } = await auth();
    return userId || null;
  } catch {
    return null;
  }
}

export async function requireVaultUser() {
  const userId = await getVaultUserId();
  if (!userId) {
    const error = new Error("Authentication required");
    error.status = 401;
    throw error;
  }
  return userId;
}
