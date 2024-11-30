import React from "react";
import { Trash2Icon, type LucideIcon } from "lucide-react";
import {
  Blocks,
  Calendar,
  MessageCircleQuestion,
  Settings2,
  Trash2,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Settings from "../settings/settings";
import Trash from "./trash";
import CypressTrashIcon from "../icons/cypressTrashIcon";
const navSecondary = [
  {
    title: "Calendar",
    icon: Calendar,
  },
  {
    title: "Templates",
    icon: Blocks,
  },
  {
    title: "Help",
    icon: MessageCircleQuestion,
  },
];

export function NavSecondary({ ...props }) {
  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu>
          {navSecondary.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <span>
                  <item.icon />
                  <span>{item.title}</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          <Trash>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <span>
                  <Trash2Icon />
                  <span>Trash</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </Trash>
          <Settings>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <span>
                  <Settings2 />
                  <span>Settings</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </Settings>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
