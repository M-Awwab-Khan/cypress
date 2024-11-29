"use client";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbList,
} from "@/components/ui/breadcrumb";
import { useAppState } from "@/lib/providers/state-provider";
import { useMemo } from "react";

const Breadcrumbs = ({
  docId,
  docType,
}: {
  docId: string;
  docType: string;
}) => {
  const { state, workspaceId, folderId } = useAppState();
  let workspace;
  let folder;
  let file;

  workspace = useMemo(
    () => state.workspaces.find((workspace) => workspace.id === workspaceId),
    [state.workspaces, workspaceId]
  );

  if (docType === "folder" || docType === "file") {
    folder = useMemo(
      () => workspace?.folders.find((folder) => folder.id === folderId),
      [workspace, folderId]
    );
  }

  if (docType === "file") {
    file = useMemo(
      () => folder?.files.find((file) => file.id === docId),
      [folder, docId]
    );
  }
  console.log(workspace, folder, file);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={`/dashboard/${workspace?.id}`}>
            {workspace?.iconId} {workspace?.title}
          </BreadcrumbLink>
        </BreadcrumbItem>
        {(docType === "folder" || docType === "file") && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href={`/dashboard/${workspace?.id}/${folder?.id}`}
              >
                {folder?.iconId} {folder?.title}
              </BreadcrumbLink>
            </BreadcrumbItem>
            {docType === "file" && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href={`/dashboard/${workspace?.id}/${folder?.id}/${file?.id}`}
                  >
                    {file?.iconId} {file?.title}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default Breadcrumbs;
