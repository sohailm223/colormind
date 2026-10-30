import { NextResponse } from "next/server";

import {
  FILEDROPS_MAX_FILE_LABEL,
  FILEDROPS_SINGLE_SHOT_BYTES,
} from "@/lib/filedropsLimits";
import { chunkBytes, maxDropBytes, maxFileBytes } from "@/lib/filedropsServer";
import { getFileDropsBackend } from "@/lib/filedropsAvailability.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
 * What this deployment will actually accept, so the interface never advertises
 * a limit the backend would refuse. The PHP store answers the same shape from
 * limits.php.
 */
export async function GET() {
  return NextResponse.json({
    backend: getFileDropsBackend(),
    maxFileBytes: maxFileBytes(),
    maxFileLabel: FILEDROPS_MAX_FILE_LABEL,
    maxDropBytes: maxDropBytes(),
    chunkSize: chunkBytes(),
    singleShotBytes: FILEDROPS_SINGLE_SHOT_BYTES,
  });
}
