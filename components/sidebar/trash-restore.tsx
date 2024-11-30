"use client";
import { appFoldersType, useAppState } from "@/lib/providers/state-provider";
import { File, Folder } from "@/lib/supabase/supabase.types";
import { DockIcon, FileIcon, FolderIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Trash2Icon } from "lucide-react";
import { Undo2 } from "lucide-react";
import { Button } from "../ui/button";
import {
  deleteFile,
  deleteFolder,
  updateFile,
  updateFolder,
} from "@/lib/supabase/queries";
import { useRouter } from "next/navigation";

const TrashRestore = () => {
  const { state, workspaceId, dispatch } = useAppState();
  const [folders, setFolders] = useState<appFoldersType[] | []>([]);
  const [files, setFiles] = useState<File[] | []>([]);
  const router = useRouter();

  useEffect(() => {
    const stateFolders =
      state.workspaces
        .find((workspace) => workspace.id === workspaceId)
        ?.folders.filter((folder) => folder.inTrash) || [];
    setFolders(stateFolders);

    let stateFiles: File[] = [];
    state.workspaces
      .find((workspace) => workspace.id === workspaceId)
      ?.folders.forEach((folder) => {
        folder.files.forEach((file) => {
          if (file.inTrash) {
            stateFiles.push({ ...file, folderId: folder.id });
          }
        });
      });
    setFiles(stateFiles);
  }, [state, workspaceId]);

  const restoreFileHandler = async (docType: string, doc: File | Folder) => {
    if (docType === "file") {
      if (!workspaceId) return;
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file: { inTrash: "" },
          fileId: doc.id,
          folderId: doc.folderId,
          workspaceId,
        },
      });
      await updateFile({ inTrash: "" }, doc.id);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "UPDATE_FOLDER",
        payload: { folder: { inTrash: "" }, folderId: doc.id, workspaceId },
      });
      await updateFolder({ inTrash: "" }, doc.id);
    }
  };
  const deleteFileHandler = async (docType: string, doc: File | Folder) => {
    if (docType === "file") {
      if (!workspaceId) return;
      dispatch({
        type: "DELETE_FILE",
        payload: { fileId: doc.id, folderId: doc.folderId, workspaceId },
      });
      await deleteFile(doc.id);
      router.replace(`/dashboard/${workspaceId}/${doc.folderId}`);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "DELETE_FOLDER",
        payload: { folderId: doc.id, workspaceId },
      });
      await deleteFolder(doc.id);
      router.replace(`/dashboard/${workspaceId}`);
    }
  };

  return (
    <section className="p-2">
      {!!folders.length && (
        <>
          <h3 className="text-sm text-muted-foreground">Folders</h3>
          {folders.map((folder) => (
            <div className="flex flex-row gap-2 w-full">
              <Link
                className="hover:bg-muted/70
              rounded-md
              basis-3/4
            p-2
            flex
            items-center
            justify-between"
                href={`/dashboard/${folder.workspaceId}/${folder.id}`}
                key={folder.id}
              >
                <article>
                  <aside className="flex items-center gap-2">
                    <FolderIcon />
                    {folder.title}
                  </aside>
                </article>
              </Link>
              <div className="flex basis-1/4 gap-2 items-center">
                <Button
                  variant={"ghost"}
                  onClick={() => deleteFileHandler("folder", folder)}
                >
                  <Trash2Icon className="w-5 h-5" />
                </Button>
                <Button
                  variant={"ghost"}
                  onClick={() => restoreFileHandler("folder", folder)}
                >
                  <Undo2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          ))}
        </>
      )}
      {!!files.length && (
        <>
          <h3>Files</h3>
          {files.map((file) => (
            <div className="flex flex-row gap-2 w-full">
              <Link
                className="hover:bg-muted/70
              rounded-md
              basis-3/4
            p-2
            flex
            items-center
            justify-between"
                href={`/dashboard/${file.workspaceId}/${file.folderId}/${file.id}`}
                key={file.id}
              >
                <article>
                  <aside className="flex items-center gap-2">
                    <FolderIcon />
                    {file.title}
                  </aside>
                </article>
              </Link>
              <div className="flex basis-1/4 gap-2 items-center">
                <Button
                  variant={"ghost"}
                  onClick={() => deleteFileHandler("file", file)}
                >
                  <Trash2Icon className="w-5 h-5" />
                </Button>
                <Button
                  variant={"ghost"}
                  onClick={() => restoreFileHandler("file", file)}
                >
                  <Undo2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          ))}
        </>
      )}
      {!files.length && !folders.length && (
        <div
          className="
          text-muted-foreground
          absolute
          top-[50%]
          left-[50%]
          transform
          -translate-x-1/2
          -translate-y-1/2

      "
        >
          No Items in trash
        </div>
      )}
    </section>
  );
};

export default TrashRestore;
