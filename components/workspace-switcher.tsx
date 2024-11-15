"use client";
import React, { useState, useEffect } from "react";
import { ChevronDown, Plus } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Workspace } from "@/lib/supabase/supabase.types";
import { useAppState } from "@/lib/providers/state-provider";
import SelectedWorkspaceItem from "./selectedWorkspaceItem";

interface WorkspaceSwitcherProps {
  privateWorkspaces: Workspace[] | [];
  sharedWorkspaces: Workspace[] | [];
  collaboratingWorkspaces: Workspace[] | [];
  defaultValue: Workspace | undefined;
}

export const WorkspaceSwitcher: React.FC<WorkspaceSwitcherProps> = ({
  privateWorkspaces,
  sharedWorkspaces,
  collaboratingWorkspaces,
  defaultValue,
}) => {
  const [activeWorkspace, setActiveWorkspace] = useState(defaultValue);
  const { dispatch, state } = useAppState();

  useEffect(() => {
    if (!state.workspaces.length) {
      dispatch({
        type: "SET_WORKSPACES",
        payload: {
          workspaces: [
            ...privateWorkspaces,
            ...sharedWorkspaces,
            ...collaboratingWorkspaces,
          ].map((workspace) => ({ ...workspace, folders: [] })),
        },
      });
    }
  }, [privateWorkspaces, collaboratingWorkspaces, sharedWorkspaces]);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton className="w-fit px-1.5">
              <SelectedWorkspaceItem workspace={activeWorkspace} />
              <ChevronDown className="opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64 rounded-lg"
            align="start"
            side="bottom"
            sideOffset={4}
          >
            {!!privateWorkspaces.length && (
              <>
                <DropdownMenuLabel className="text-xs text-foreground ">
                  Private
                </DropdownMenuLabel>
                {privateWorkspaces.map((workspace, index) => (
                  <SelectedWorkspaceItem
                    key={workspace.title}
                    workspace={workspace}
                    onClick={(workspace) => setActiveWorkspace(workspace)}
                  />
                ))}
              </>
            )}
            {!!sharedWorkspaces.length && (
              <>
                <DropdownMenuSeparator />
                <SelectedWorkspaceItem
                  workspace={sharedWorkspaces[0]}
                  onClick={(workspace) => setActiveWorkspace(workspace)}
                />
              </>
            )}
            {!!collaboratingWorkspaces.length && (
              <>
                <DropdownMenuSeparator />
                <SelectedWorkspaceItem
                  workspace={sharedWorkspaces[0]}
                  onClick={(workspace) => setActiveWorkspace(workspace)}
                />
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 p-2">
              <div className="flex size-6 items-center justify-center rounded-md border bg-background">
                <Plus className="size-4" />
              </div>
              <div className="font-medium text-foreground">Add workspace</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
