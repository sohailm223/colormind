"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/header/Header";
import ToolSidebar from "@/components/tools/ToolSidebar";
import TopLoadingBar from "@/components/TopLoadingBar";
import ToolActivityTracker from "@/components/tools/ToolActivityTracker";
import CopyStatusToast from "@/components/tools/CopyStatusToast";

export default function SiteChrome({ children, footer }) {
  const pathname = usePathname();
  const isToolsRoute = pathname === "/tools" || pathname.startsWith("/tools/");

  if (isToolsRoute) {
    return (
      <>
        <TopLoadingBar />
        <ToolActivityTracker />
        <CopyStatusToast />
        <ToolSidebar />
        <div className="tool-shell flex min-h-screen flex-col pb-20 pt-14 md:pb-0 md:pt-0">
          <div className="flex-1 pl-[72px]">{children}</div>
          {footer}
        </div>
      </>
    );
  }

  return (
    <>
      <TopLoadingBar />
      <Header />
      <CopyStatusToast />
      {children}
      {footer}
    </>
  );
}
