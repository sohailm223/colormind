import os from "node:os";
import path from "node:path";

export function getFileDropsStorageRoot() {
  if (process.env.FILEDROPS_STORAGE_DIR) {
    return process.env.FILEDROPS_STORAGE_DIR;
  }

  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), ".filedrops-storage");
  }

  return path.join(process.cwd(), ".filedrops-storage");
}
