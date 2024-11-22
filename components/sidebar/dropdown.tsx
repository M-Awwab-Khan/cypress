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
          <a
            className="cursor-pointer"
            onClick={() => navigatePage(id, listType)}
            title={title}
          >
            <div className="flex gap-2 left-4 relative">
              <span className="hover:bg-sidebar-background">
                <EmojiPicker getValue={handleEmojiChange}>{iconId}</EmojiPicker>
              </span>
              <span>{title}</span>
            </div>
          </a>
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
