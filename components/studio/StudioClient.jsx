"use client";

import { NextStudio } from "next-sanity/studio";

// Kept in its own module so the ~1.4 MB editor bundle is only ever requested
// when a deployment has Sanity configured.
import config from "@/sanity.config";

export default function StudioClient() {
  return <NextStudio config={config} />;
}
