
"use client";

import { useEffect } from "react";

export default function AdUnit({ placement = "content" }) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, []);

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className="mx-auto w-full max-w-[1200px] overflow-hidden px-4 py-8 md:px-6"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-3238655217139300"
        data-ad-slot="9541084022"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
