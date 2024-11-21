"use client";
import { Folder } from "@/lib/supabase/supabase.types";
import { useAppState } from "@/lib/providers/state-provider";
import React, { useEffect, useState } from "react";
import { useSupabaseUser } from "@/lib/providers/supabase-user-provider";
import { createFolder } from "@/lib/supabase/queries";
import { v4 } from "uuid";
import {
  ArrowUpRight,
  Link,
  MoreHorizontal,
  StarOff,
  Trash2,
  PlusIcon,
  ChevronRight,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleTrigger } from "../ui/collapsible";

export function NavFolders({
  favorites,
  workspaceFolders,
  workspaceId,
}: {
  favorites: {
    name: string;
    url: string;
    emoji: string;
  }[];
  workspaceFolders: Folder[];
  workspaceId: string;
}) {
  const { isMobile } = useSidebar();
  const { state, dispatch, folderId } = useAppState();
  const { toast } = useToast();
  const [folders, setFolders] = useState<Folder[]>(workspaceFolders);
  const addFolderHandler = async () => {
    const newFolder: Folder = {
      data: null,
      id: v4(),
      createdAt: new Date().toISOString(),
      title: "Untitled",
      iconId: "📄",
      inTrash: null,
      workspaceId,
      bannerUrl: "",
    };

    dispatch({
      type: "ADD_FOLDER",
      payload: {
        workspaceId,
        folder: { ...newFolder, files: [] },
      },
    });

    const { data, error } = await createFolder(newFolder);
    if (error) {
      toast({
        title: "Error",
        variant: "destructive",
        description: "Could not create the folder",
      });
    } else {
      toast({
        title: "Success",
        description: "Created folder.",
      });
    }
  };
  //effect set initial state server app state
  useEffect(() => {
    if (workspaceFolders.length > 0) {
      dispatch({
        type: "SET_FOLDERS",
        payload: {
          workspaceId,
          folders: workspaceFolders.map((folder) => ({
            ...folder,
            files:
              state.workspaces
                .find((workspace) => workspace.id === workspaceId)
                ?.folders.find((f) => f.id === folder.id)?.files || [],
          })),
        },
      });
    }
  }, [workspaceFolders, workspaceId]);

  //effect set folders state
  useEffect(() => {
    setFolders(
      state.workspaces.find((workspace) => workspace.id === workspaceId)
        ?.folders || []
    );
  }, [state]);

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden scrollbar">
      <div className="flex flex-row justify-between align-middle items-center">
        <SidebarGroupLabel>Folders</SidebarGroupLabel>
        <PlusIcon
          onClick={addFolderHandler}
          size={16}
          className="group-hover/title:inline-block
            cursor-pointer
            text-sidebar-foreground/70
            hover:dark:text-white
          "
        />
      </div>
      <SidebarMenu className="scrollbar">
        {folders.map((folder) => (
          <Collapsible key={folder.title}>
            <SidebarMenuItem key={folder.title}>
              <SidebarMenuButton asChild>
                <a href="#" title={folder.title}>
                  <span>{folder.iconId}</span>
                  <span>{folder.title}</span>
                </a>
              </SidebarMenuButton>
              <CollapsibleTrigger asChild>
                <SidebarMenuAction
                  className="left-2 bg-sidebar-accent text-sidebar-accent-foreground data-[state=open]:rotate-90"
                  showOnHover
                >
                  <ChevronRight />
                </SidebarMenuAction>
              </CollapsibleTrigger>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuAction showOnHover>
                    <MoreHorizontal />
                    <span className="sr-only">More</span>
                  </SidebarMenuAction>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-56 rounded-lg"
                  side={isMobile ? "bottom" : "right"}
                  align={isMobile ? "end" : "start"}
                >
                  <DropdownMenuItem>
                    <StarOff className="text-muted-foreground" />
                    <span>Remove from Favorites</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link className="text-muted-foreground" />
                    <span>Copy Link</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <ArrowUpRight className="text-muted-foreground" />
                    <span>Open in New Tab</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Trash2 className="text-muted-foreground" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </Collapsible>
        ))}
        <SidebarMenuItem>
          <SidebarMenuButton className="text-sidebar-foreground/70">
            <MoreHorizontal />
            <span>More</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
