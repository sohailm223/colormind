export const DEFAULT_FILEDROPS_REMOTE_BASE = "https://filedrop.pixholm.com";
export const FILEDROPS_STORAGE_UNAVAILABLE_MESSAGE =
  "FileDrops storage is unavailable on this serverless deployment. Configure the durable remote FileDrops backend.";

export function isVercelServerless(env = process.env) {
  return env.VERCEL === "1" || Boolean(env.VERCEL_ENV);
}

export function shouldBlockLocalFileDropsApi(pathname, env = process.env) {
  return isVercelServerless(env) && pathname.startsWith("/api/filedrops/") && pathname !== "/api/filedrops/limits";
}

export function getFileDropsBackend(env = process.env) {
  const remoteBase = env.NEXT_PUBLIC_FILEDROPS_API_BASE ||
    (env.NODE_ENV === "production" ? DEFAULT_FILEDROPS_REMOTE_BASE : "");

  if (remoteBase) return "remote";
  return isVercelServerless(env) ? "unavailable" : "local";
}
