import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { NavActions } from "@/components/sidebar/nav-actions";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import React from "react";
import "@liveblocks/react-ui/styles.css";
import "@liveblocks/react-lexical/styles.css";
import "@/app/globals.css";
import { Room } from "./Room";

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: any;
}) {
  return (
    <SidebarProvider>
      <Room workspaceId="sidebar-room" storage={{ title: "" }}>
        <AppSidebar params={params} />
      </Room>
      <SidebarInset>
        <div className="w-full h-full flex flex-col">
          {/* <div className="mx-auto h-24 w-full max-w-3xl rounded-xl bg-muted/50" />
          <div className="mx-auto h-full w-full max-w-3xl rounded-xl bg-muted/50" /> */}
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
