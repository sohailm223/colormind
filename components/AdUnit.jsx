
"use client";

import { useEffect } from "react";
import Script from "next/script";

export default function AdUnit() {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, []);

  return (
    <>
      <Script
        id="adsense-script"
        async
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3238655217139300"
        crossOrigin="anonymous"
      />

      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-3238655217139300"
        data-ad-slot="9541084022"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </>
  );
}
