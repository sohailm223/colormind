
"use client";

import { useEffect, useRef } from "react";

export default function AdUnit({ placement = "content" }) {
  const adRef = useRef(null);

  useEffect(() => {
    const adElement = adRef.current;

    // React Strict Mode can replay effects in development, and client-side
    // navigation can revisit an already-filled AdSense slot. Only request an
    // ad while this element is still unprocessed.
    if (!adElement || adElement.dataset.adsbygoogleStatus) return;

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
        ref={adRef}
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
