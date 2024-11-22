"use client";
import { ChevronRight, PlusIcon, Trash2 } from "lucide-react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "../ui/collapsible";
import {
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuItem,
} from "../ui/sidebar";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/providers/state-provider";
import EmojiPicker from "../global/emoji-picker";
import { updateFolder } from "@/lib/supabase/queries";
import { useToast } from "@/hooks/use-toast";
import clsx from "clsx";
import React, { useState, useMemo } from "react";

interface DropdownProps {
  title: string;
  iconId: string;
  listType: string;
  id: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  title,
  iconId,
  listType,
  id,
}) => {
  const { state, dispatch, folderId, workspaceId } = useAppState();
  const router = useRouter();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [localTitle, setLocalTitle] = useState(title);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalTitle(e.target.value);
  };

  const handleBlur = async () => {
    if (!isEditing || !workspaceId) return;
    setIsEditing(false);

    const fId = id.split(" ");
    if (fId?.length === 1 && listType === "folder") {
      toast({ title: "Success", description: "Folder title changed." });
      await updateFolder({ title: localTitle }, fId[0]);

      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          folder: { title: localTitle },
          folderId: fId[0],
          workspaceId,
        },
      });
    }
  };

  const navigatePage = (id: string, listType: string) => {
    if (listType === "folder") {
      router.push(`/dashboard/${workspaceId}/${id}`);
    }
    if (listType === "file") {
      router.push(`/dashboard/${workspaceId}/${folderId}/${id.split(" ")[1]}`);
    }
  };

  const handleEmojiChange = async (selectedEmoji: string) => {
    if (!workspaceId) return;
    if (listType === "folder") {
      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          workspaceId,
          folderId: id,
          folder: { iconId: selectedEmoji },
        },
      });
      const { data, error } = await updateFolder({ iconId: selectedEmoji }, id);
      if (error) {
        toast({
          title: "Error",
          variant: "destructive",
          description: "Could not update the emoji for this folder",
        });
      } else {
        toast({
          title: "Success",
          description: "Update emoji for the folder",
        });
      }
    }
  };
  return (
    <Collapsible key={title}>
      <SidebarMenuItem key={title}>
        <SidebarMenuButton asChild>
          <div
            className="cursor-pointer"
            onClick={() => navigatePage(id, listType)}
          >
            <div className="flex gap-2 left-4 relative">
              <span className="hover:bg-sidebar-background">
                <EmojiPicker getValue={handleEmojiChange}>{iconId}</EmojiPicker>
              </span>
              <input
                type="text"
                value={localTitle}
                className={clsx(
                  "outline-none overflow-hidden w-[140px] text-Neutrals/neutrals-7",
                  {
                    "bg-muted": isEditing,
                    "bg-transparent": !isEditing,
                  }
                )}
                readOnly={!isEditing}
                onDoubleClick={handleDoubleClick}
                onBlur={handleBlur}
                onFocus={() => console.log("focus")}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </SidebarMenuButton>
        <CollapsibleTrigger asChild>
          <SidebarMenuAction
            className="left-0 text-sidebar-accent-foreground data-[state=open]:rotate-90"
            showOnHover
          >
            <ChevronRight />
          </SidebarMenuAction>
        </CollapsibleTrigger>
        <SidebarMenuAction showOnHover>
          <Trash2 />
        </SidebarMenuAction>
        <SidebarMenuAction className="right-7" showOnHover>
          <PlusIcon />
        </SidebarMenuAction>
      </SidebarMenuItem>
    </Collapsible>
  );
};
