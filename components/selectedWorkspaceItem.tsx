"use client";
import { Workspace } from "@/lib/supabase/supabase.types";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";

interface SelectedWorkspaceItemProps {
  workspace: Workspace;
  onClick?: (workspace: Workspace) => void;
}

const SelectedWorkspaceItem: React.FC<SelectedWorkspaceItemProps> = ({
  workspace,
  onClick,
}) => {
  const [logo, setLogo] = useState("/cypresslogo.svg");

  useEffect(() => {
    const fetchLogo = () => {
      if (workspace.logo) {
        const supabase = createClient();
        const path = supabase.storage
          .from("workspace-logos")
          .getPublicUrl(workspace.logo)?.data.publicUrl;
        setLogo(path);
      }
    };

    fetchLogo();
  }, [workspace]);

  return (
    <Link href={`/workspace/${workspace.id}`}>
      <div
        className="flex items-center p-2 rounded-sm hover:bg-muted"
        onClick={() => onClick && onClick(workspace)}
      >
        {logo ? (
          <Image
            src={logo}
            alt={workspace.title}
            width={24}
            height={24}
            className="rounded-sm"
          />
        ) : (
          <div className="w-8 h-8 bg-gray-200 rounded-sm"></div>
        )}
        <span className="ml-4 text-sm">{workspace.title}</span>
      </div>
    </Link>
  );
};

export default SelectedWorkspaceItem;
