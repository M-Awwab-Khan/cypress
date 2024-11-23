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
import WorkspaceCreator from "../global/workspace-creator";
import CustomDialogTrigger from "../global/custom-dialog-trigger";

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

  useEffect(() => {
    const selectedWorkspace = state.workspaces.find(
      (workspace) => workspace.id === activeWorkspace?.id
    );
    if (selectedWorkspace) {
      setActiveWorkspace(selectedWorkspace);
    }
  }, [state.workspaces, defaultValue]);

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
                <DropdownMenuLabel className="text-xs text-foreground ">
                  Shared
                </DropdownMenuLabel>
                {sharedWorkspaces.map((workspace, index) => (
                  <SelectedWorkspaceItem
                    key={workspace.title}
                    workspace={workspace}
                    onClick={(workspace) => setActiveWorkspace(workspace)}
                  />
                ))}
              </>
            )}
            {!!collaboratingWorkspaces.length && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-foreground ">
                  Collaborating
                </DropdownMenuLabel>
                {collaboratingWorkspaces.map((workspace, index) => (
                  <SelectedWorkspaceItem
                    key={workspace.title}
                    workspace={workspace}
                    onClick={(workspace) => setActiveWorkspace(workspace)}
                  />
                ))}
              </>
            )}
            <DropdownMenuSeparator />
            <CustomDialogTrigger
              header="Create A Workspace"
              content={<WorkspaceCreator />}
              description="Workspaces give you the power to collaborate with others. You can change your workspace privacy settings after creating the workspace too."
              className="w-full scrollbar"
            >
              <div
                className="flex
              transition-all
              p-2
              rounded-sm
              hover:bg-muted
              justify-center
              items-center
              w-full"
              >
                <Plus className="w-3 h-3 mr-2" />
                <span className="text-sm">Create workspace</span>
              </div>
            </CustomDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
