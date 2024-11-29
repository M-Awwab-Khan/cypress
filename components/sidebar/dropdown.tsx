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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "../ui/sidebar";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/providers/state-provider";
import EmojiPicker from "../global/emoji-picker";
import { useToast } from "@/hooks/use-toast";
import clsx from "clsx";
import React, { useEffect, useState } from "react";
import { v4 } from "uuid";
import { createFile, updateFile, updateFolder } from "@/lib/supabase/queries";
import { File } from "@/lib/supabase/supabase.types";
import { useSupabaseUser } from "@/lib/providers/supabase-user-provider";
import { useBroadcastEvent } from "@liveblocks/react";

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
  const { state, dispatch, folderId, workspaceId, fileId } = useAppState();
  const router = useRouter();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [localTitle, setLocalTitle] = useState(title);
  const { user } = useSupabaseUser();
  const broadcast = useBroadcastEvent();

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  useEffect(() => {
    setLocalTitle(title);
  }, [title]);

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

      broadcast({
        type: "UPDATE_FOLDER",
        payload: {
          folder: { title: localTitle },
          folderId: fId[0],
          workspaceId,
        },
      });

      await fetch(
        `https://api.liveblocks.io/v2/rooms/${folderId}/broadcast_event`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_LIVEBLOCKS_SECRET_KEY}`,
          },
          body: JSON.stringify({
            type: "UPDATE_TITLE",
            payload: {
              title: localTitle,
            },
          }),
        }
      );
    }
    if (fId?.length === 2 && listType === "file") {
      toast({ title: "Success", description: "File title changed." });
      await updateFile({ title: localTitle }, fId[1]);

      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file: { title: localTitle },
          folderId: fId[0],
          fileId: fId[1],
          workspaceId,
        },
      });

      broadcast({
        type: "UPDATE_FILE",
        payload: {
          file: { title: localTitle },
          folderId: fId[0],
          fileId: fId[1],
          workspaceId,
        },
      });

      await fetch(
        `https://api.liveblocks.io/v2/rooms/${fileId}/broadcast_event`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_LIVEBLOCKS_SECRET_KEY}`,
          },
          body: JSON.stringify({
            type: "UPDATE_TITLE",
            payload: {
              title: localTitle,
            },
          }),
        }
      );
    }
  };

  const navigatePage = (id: string, listType: string) => {
    if (listType === "folder") {
      router.push(`/dashboard/${workspaceId}/${id}`);
    }
    if (listType === "file") {
      router.push(
        `/dashboard/${workspaceId}/${id.split(" ")[0]}/${id.split(" ")[1]}`
      );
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

      broadcast({
        type: "UPDATE_FOLDER",
        payload: {
          folderId: id,
          folder: { iconId: selectedEmoji },
          workspaceId,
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
    if (listType === "file") {
      const fId = id.split(" ");
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          workspaceId,
          folderId: fId[0],
          fileId: fId[1],
          file: { iconId: selectedEmoji },
        },
      });

      broadcast({
        type: "UPDATE_FILE",
        payload: {
          fileId: fId[1],
          folderId: fId[0],
          file: { iconId: selectedEmoji },
          workspaceId,
        },
      });
      const { data, error } = await updateFile(
        { iconId: selectedEmoji },
        fId[1]
      );
      if (error) {
        toast({
          title: "Error",
          variant: "destructive",
          description: "Could not update the emoji for this file",
        });
      } else {
        toast({
          title: "Success",
          description: "Update emoji for the file",
        });
      }
    }
  };

  const addNewFile = async () => {
    if (!workspaceId) return;
    const newFile: File = {
      folderId: id,
      data: null,
      createdAt: new Date().toISOString(),
      inTrash: null,
      title: "Untitled",
      iconId: "📄",
      id: v4(),
      workspaceId,
      bannerUrl: "",
    };
    dispatch({
      type: "ADD_FILE",
      payload: { file: newFile, folderId: id, workspaceId },
    });

    broadcast({
      type: "ADD_FILE",
      payload: { file: newFile, folderId: id, workspaceId },
    });
    const { data, error } = await createFile(newFile);
    if (error) {
      toast({
        title: "Error",
        variant: "destructive",
        description: "Could not create a file",
      });
    } else {
      toast({
        title: "Success",
        description: "File created.",
      });
    }
  };

  const moveToTrash = async () => {
    if (!user?.email || !workspaceId) return;
    const pathId = id.split(" ");
    if (listType === "folder") {
      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          folder: { inTrash: `Deleted by ${user?.email}` },
          folderId: pathId[0],
          workspaceId,
        },
      });

      broadcast({
        type: "UPDATE_FOLDER",
        payload: {
          folder: { inTrash: `Deleted by ${user?.email}` },
          folderId: pathId[0],
          workspaceId,
        },
      });
      const { data, error } = await updateFolder(
        { inTrash: `Deleted by ${user?.email}` },
        pathId[0]
      );
      if (error) {
        toast({
          title: "Error",
          variant: "destructive",
          description: "Could not move the folder to trash",
        });
      } else {
        toast({
          title: "Success",
          description: "Moved folder to trash",
        });
      }
    }

    if (listType === "file") {
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file: { inTrash: `Deleted by ${user?.email}` },
          folderId: pathId[0],
          workspaceId,
          fileId: pathId[1],
        },
      });

      broadcast({
        type: "UPDATE_FILE",
        payload: {
          file: { inTrash: `Deleted by ${user?.email}` },
          folderId: pathId[0],
          fileId: pathId[1],
          workspaceId,
        },
      });
      const { data, error } = await updateFile(
        { inTrash: `Deleted by ${user?.email}` },
        pathId[1]
      );
      if (error) {
        toast({
          title: "Error",
          variant: "destructive",
          description: "Could not move the folder to trash",
        });
      } else {
        toast({
          title: "Success",
          description: "Moved folder to trash",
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
            <div
              className={clsx("flex gap-2 relative", {
                "left-4": listType === "folder",
              })}
            >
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
        {listType === "folder" && (
          <CollapsibleTrigger asChild>
            <SidebarMenuAction
              className="left-0 text-sidebar-accent-foreground data-[state=open]:rotate-90"
              showOnHover
            >
              <ChevronRight />
            </SidebarMenuAction>
          </CollapsibleTrigger>
        )}
        <SidebarMenuAction showOnHover>
          <Trash2 onClick={moveToTrash} />
        </SidebarMenuAction>
        {listType === "folder" && (
          <SidebarMenuAction className="right-7" showOnHover>
            <PlusIcon onClick={addNewFile} />
          </SidebarMenuAction>
        )}
        <CollapsibleContent>
          <SidebarMenuSub>
            {state.workspaces
              .find((w) => w.id === workspaceId)
              ?.folders.find((f) => f.id === id)
              ?.files.filter((file) => !file.inTrash)
              .map((file) => (
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton asChild>
                    <Dropdown
                      title={file.title}
                      iconId={file.iconId}
                      listType="file"
                      id={`${id} ${file.id}`}
                    />
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
};
