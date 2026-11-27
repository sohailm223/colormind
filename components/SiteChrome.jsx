"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/header/Header";
import ToolSidebar from "@/components/tools/ToolSidebar";
import TopLoadingBar from "@/components/TopLoadingBar";
import ToolActivityTracker from "@/components/tools/ToolActivityTracker";
import ToolPageHeader from "@/components/tools/ToolPageHeader";
import CopyStatusToast from "@/components/tools/CopyStatusToast";
import AppTabBar, { useAppTabBar } from "@/components/app/AppTabBar";
import ToolWorkspaceHub from "@/components/tools/ToolWorkspaceHub";

export default function SiteChrome({ children, footer }) {
  const pathname = usePathname();
  const isToolsRoute = pathname === "/tools" || pathname.startsWith("/tools/") || pathname.startsWith("/color/");
  const showTabBar = useAppTabBar(pathname);

  if (isToolsRoute) {
    return (
      <>
        <TopLoadingBar />
        <ToolActivityTracker />
        <CopyStatusToast />
        <ToolSidebar />
        <ToolWorkspaceHub />
        <div className="tool-shell flex min-h-screen flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] pt-[calc(3.5rem+env(safe-area-inset-top))] md:pb-0 md:pt-0">
          <div className="flex-1 md:pl-[72px]">
            <ToolPageHeader pathname={pathname} />
            {children}
            {footer}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopLoadingBar />
      <Header />
      <CopyStatusToast />
      {/* The fixed tab bar overlays the page, so the content is padded by its
          height plus any home-indicator inset rather than ending behind it. */}
      <div className={showTabBar ? "pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0" : ""}>
        {children}
        {footer}
      </div>
      {showTabBar ? <AppTabBar pathname={pathname} /> : null}
    </>
  );
}
