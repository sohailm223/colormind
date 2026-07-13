"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/header/Header";
import ToolSidebar from "@/components/tools/ToolSidebar";

export default function SiteChrome({ children, footer }) {
  const pathname = usePathname();
  const isToolsRoute = pathname === "/tools" || pathname.startsWith("/tools/");

  if (isToolsRoute) {
    return (
      <>
        <ToolSidebar />
        <div className="tool-shell flex min-h-screen flex-col pb-20 pt-14 md:pb-0 md:pl-[64px] md:pt-0">
          <div className="flex-1">{children}</div>
          {footer}
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      {children}
      {footer}
    </>
  );
}
