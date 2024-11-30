"use client";

import { useState, useEffect, useMemo } from "react";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { TRANSFORMERS } from "@lexical/markdown";
import { CodeNode } from "@lexical/code";
import { LinkNode } from "@lexical/link";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import {
  AnchoredThreads,
  FloatingComposer,
  FloatingThreads,
  liveblocksConfig,
  LiveblocksPlugin,
  useIsEditorReady,
} from "@liveblocks/react-lexical";
import {
  ClientSideSuspense,
  useBroadcastEvent,
  useEventListener,
  useThreads,
} from "@liveblocks/react";
import DraggableBlockPlugin from "../plugins/DraggableBlockPlugin";
import { PreserveSelectionPlugin } from "../plugins/PreserveSelectionPlugin";
import { DocumentName } from "./DocumentName";
import { FloatingToolbar } from "./FloatingToolbar";
import editorTheme from "./EditorTheme";
import { File, Folder, Workspace } from "@/lib/supabase/supabase.types";
import { createClient } from "@/lib/supabase/client";
import { useAppState } from "@/lib/providers/state-provider";
import Image from "next/image";
import EmojiPicker from "../global/emoji-picker";
import BannerUpload from "../global/banner-upload";
import { Button } from "@/components/ui/button";
import { XCircleIcon } from "lucide-react";
import {
  updateWorkspace,
  updateFile,
  updateFolder,
} from "@/lib/supabase/queries";
import { deleteFile, deleteFolder } from "@/lib/supabase/queries";
import { useRouter } from "next/navigation";

// Wrap your initial config with `liveblocksConfig`
const initialConfig = liveblocksConfig({
  namespace: "Demo",
  nodes: [
    HorizontalRuleNode,
    CodeNode,
    LinkNode,
    ListNode,
    ListItemNode,
    HeadingNode,
    QuoteNode,
  ],
  onError: (error: unknown) => {
    console.error(error);
    throw error;
  },
  theme: editorTheme,
});

interface EditorProps {
  docDetails: File | Folder | Workspace;
  docId: string;
  docType: "workspace" | "folder" | "file";
}

export function Editor({ docType, docId, docDetails }: EditorProps) {
  const { state, dispatch, workspaceId, folderId } = useAppState();
  const supabase = createClient();
  const ready = useIsEditorReady();
  const { threads } = useThreads();
  const [deletingBanner, setDeletingBanner] = useState(false);
  const broadcast = useBroadcastEvent();
  const router = useRouter();

  useEventListener(({ event, user, connectionId }) => {
    console.log(event);
    if (event.type === "UPDATE_FILE") {
      const { fileId, file, folderId, workspaceId } = event.payload;
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file,
          fileId,
          folderId,
          workspaceId,
        },
      });
    }

    if (event.type === "UPDATE_FOLDER") {
      const { folderId, folder, workspaceId } = event.payload;
      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          folder,
          folderId,
          workspaceId,
        },
      });
    }

    if (event.type === "UPDATE_WORKSPACE") {
      const { workspace, workspaceId } = event.payload;
      dispatch({
        type: "UPDATE_WORKSPACE",
        payload: {
          workspace,
          workspaceId,
        },
      });
    }
  });

  // Fetch the initial content of the document
  const details = useMemo(() => {
    let selectedDoc;
    if (docType === "workspace") {
      selectedDoc = state.workspaces.find(
        (workspace) => workspace.id === docId
      );
    }
    if (docType === "folder") {
      selectedDoc = state.workspaces
        .find((workspace) => workspace.id === workspaceId)
        ?.folders.find((folder) => folder.id === docId);
    }
    if (docType === "file") {
      selectedDoc = state.workspaces
        .find((workspace) => workspace.id === workspaceId)
        ?.folders.find((folder) => folder.id === folderId)
        ?.files.find((file) => file.id === docId);
    }

    if (selectedDoc) {
      return selectedDoc;
    }

    return {
      title: docDetails.title,
      iconId: docDetails.iconId,
      createdAt: docDetails.createdAt,
      data: docDetails.data,
      inTrash: docDetails.inTrash,
      bannerUrl: docDetails.bannerUrl,
    } as Workspace | Folder | File;
  }, [state, workspaceId, folderId]);

  const iconOnChange = async (icon: string) => {
    if (!docId) return;
    if (docType === "workspace") {
      dispatch({
        type: "UPDATE_WORKSPACE",
        payload: { workspace: { iconId: icon }, workspaceId: docId },
      });
      broadcast({
        type: "UPDATE_WORKSPACE",
        payload: { workspaceId: docId, workspace: { iconId: icon } },
      });
      await updateWorkspace({ iconId: icon }, docId);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          folder: { iconId: icon },
          workspaceId,
          folderId: docId,
        },
      });
      broadcast({
        type: "UPDATE_FOLDER",
        payload: {
          folderId: docId,
          folder: { iconId: icon },
          workspaceId,
        },
      });
      await fetch(
        "https://api.liveblocks.io/v2/rooms/sidebar-room/broadcast_event",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_LIVEBLOCKS_SECRET_KEY}`,
          },
          body: JSON.stringify({
            type: "UPDATE_FOLDER",
            payload: {
              folderId: docId,
              folder: { iconId: icon },
              workspaceId,
            },
          }),
        }
      );

      await updateFolder({ iconId: icon }, docId);
    }
    if (docType === "file") {
      if (!workspaceId || !folderId) return;

      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file: { iconId: icon },
          workspaceId,
          folderId,
          fileId: docId,
        },
      });

      broadcast({
        type: "UPDATE_FILE",
        payload: {
          fileId: docId,
          file: { iconId: icon },
          folderId,
          workspaceId,
        },
      });

      fetch("https://api.liveblocks.io/v2/rooms/sidebar-room/broadcast_event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_LIVEBLOCKS_SECRET_KEY}`,
        },
        body: JSON.stringify({
          type: "UPDATE_FILE",
          payload: {
            fileId: docId,
            file: { iconId: icon },
            folderId,
            workspaceId,
          },
        }),
      });
      await updateFile({ iconId: icon }, docId);
    }
  };

  const deleteBanner = async () => {
    if (!docId) return;
    setDeletingBanner(true);
    if (docType === "file") {
      if (!folderId || !workspaceId) return;
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          fileId: docId,
          file: { bannerUrl: "" },
          folderId,
          workspaceId,
        },
      });
      broadcast({
        type: "UPDATE_FILE",
        payload: {
          fileId: docId,
          file: { bannerUrl: "" },
          folderId,
          workspaceId,
        },
      });
      await supabase.storage.from("file-banners").remove([`banner-${docId}`]);
      await updateFile({ bannerUrl: "" }, docId);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "UPDATE_FOLDER",
        payload: { folder: { bannerUrl: "" }, folderId: docId, workspaceId },
      });
      broadcast({
        type: "UPDATE_FOLDER",
        payload: { folderId: docId, folder: { bannerUrl: "" }, workspaceId },
      });
      await supabase.storage.from("file-banners").remove([`banner-${docId}`]);
      await updateFolder({ bannerUrl: "" }, docId);
    }
    if (docType === "workspace") {
      dispatch({
        type: "UPDATE_WORKSPACE",
        payload: {
          workspace: { bannerUrl: "" },
          workspaceId: docId,
        },
      });

      broadcast({
        type: "UPDATE_WORKSPACE",
        payload: { workspaceId: docId, workspace: { bannerUrl: "" } },
      });
      await supabase.storage.from("file-banners").remove([`banner-${docId}`]);
      await updateWorkspace({ bannerUrl: "" }, docId);
    }
    setDeletingBanner(false);
  };

  const restoreFileHandler = async () => {
    if (docType === "file") {
      if (!folderId || !workspaceId) return;
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          file: { inTrash: "" },
          fileId: docId,
          folderId,
          workspaceId,
        },
      });
      await updateFile({ inTrash: "" }, docId);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "UPDATE_FOLDER",
        payload: { folder: { inTrash: "" }, folderId: docId, workspaceId },
      });
      await updateFolder({ inTrash: "" }, docId);
    }
  };
  const deleteFileHandler = async () => {
    if (docType === "file") {
      if (!folderId || !workspaceId) return;
      dispatch({
        type: "DELETE_FILE",
        payload: { fileId: docId, folderId, workspaceId },
      });
      await deleteFile(docId);
      router.replace(`/dashboard/${workspaceId}`);
    }
    if (docType === "folder") {
      if (!workspaceId) return;
      dispatch({
        type: "DELETE_FOLDER",
        payload: { folderId: docId, workspaceId },
      });
      await deleteFolder(docId);
      router.replace(`/dashboard/${workspaceId}`);
    }
  };

  // Used by the drag handle
  const [floatingAnchorElem, setFloatingAnchorElem] =
    useState<HTMLDivElement | null>(null);
  const onRef = (_floatingAnchorElem: HTMLDivElement) => {
    if (_floatingAnchorElem !== null) {
      setFloatingAnchorElem(_floatingAnchorElem);
    }
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div
        // Target the cursors and raise their z-index above the editor
        className="first:*:z-10 contents"
      >
        <LiveblocksPlugin>
          <div className="relative flex flex-row justify-between h-[calc(100%-60px)] w-full flex-1 overflow-y-auto overflow-x-hidden">
            <div className="w-full flex flex-col">
              {details.inTrash && (
                <article
                  className="py-2
          z-40
          bg-[#EB5757]
          flex
          md:flex-row
          flex-col
          justify-center
          items-center
          gap-4
          flex-wrap"
                >
                  <div
                    className="flex
            flex-col
            md:flex-row
            gap-2
            justify-center
            items-center"
                  >
                    <span className="text-white">
                      This {docType} is in the trash.
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-transparent
                border-white
                text-white
                hover:bg-white
                hover:text-[#EB5757]
                "
                      onClick={restoreFileHandler}
                    >
                      Restore
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-transparent
                border-white
                text-white
                hover:bg-white
                hover:text-[#EB5757]
                "
                      onClick={deleteFileHandler}
                    >
                      Delete
                    </Button>
                  </div>
                  <span className="text-sm text-white">{details.inTrash}</span>
                </article>
              )}
              {details.bannerUrl && (
                <div className="absolute w-full h-[250px]">
                  <Image
                    src={
                      supabase.storage
                        .from("file-banners")
                        .getPublicUrl(details.bannerUrl).data.publicUrl
                    }
                    fill
                    className="w-full object-cover"
                    alt="Banner Image"
                  />
                </div>
              )}

              <div className="relative h-full w-full top-[230px]">
                {/* The floating composer for creating new threads */}
                <FloatingComposer className="w-[350px]" />

                {/* The floating threads that appear on mobile */}
                {threads ? (
                  <FloatingThreads
                    threads={threads}
                    className="block xl:hidden"
                  />
                ) : null}

                <div className="xl:mr-[200px]">
                  <div className="relative max-w-[740px] w-full mx-auto pb-[400px]">
                    <div className="absolute left-full -ml-8">
                      {/* The anchored threads in the sidebar, on desktop */}
                      {threads ? (
                        <AnchoredThreads
                          threads={threads}
                          className="w-[270px] hidden xl:block"
                        />
                      ) : null}
                    </div>

                    <header>
                      <h1 className="mb-0">
                        <ClientSideSuspense
                          fallback={
                            <div className="m-8 bg-gray-200/40 animate-pulse h-11 rounded-lg w-[400px] max-w-full" />
                          }
                        >
                          <div className="text-[80px]">
                            <EmojiPicker getValue={iconOnChange}>
                              <div
                                className="w-[100px]
                                cursor-pointer
                                transition-colors
                                h-[100px]
                                flex
                                items-center
                                justify-center
                                hover:bg-muted
                                rounded-xl"
                              >
                                {details.iconId}
                              </div>
                            </EmojiPicker>
                          </div>
                          <div className="flex ">
                            <BannerUpload
                              id={docId}
                              docType={docType}
                              className="
                    text-sm
                    text-muted-foreground
                    p-2
                    hover:text-card-foreground
                    transition-all
                    rounded-md"
                              children=<>
                                {details.bannerUrl
                                  ? "Update Banner"
                                  : "Add Banner"}
                              </>
                            />
                            {details.bannerUrl && (
                              <Button
                                disabled={deletingBanner}
                                onClick={deleteBanner}
                                variant="ghost"
                                className="gap-2 hover:bg-background
                flex
                item-center
                justify-center
                text-sm
                text-muted-foreground
                w-36
                p-2
                rounded-md"
                              >
                                <XCircleIcon size={16} />
                                <span className="whitespace-nowrap font-normal">
                                  Remove Banner
                                </span>
                              </Button>
                            )}
                          </div>

                          <DocumentName docId={docId} docType={docType} />
                        </ClientSideSuspense>
                      </h1>
                    </header>

                    {!ready ? (
                      <div className="mx-8 mt-4 bg-gray-200/40 animate-pulse w-full h-32 rounded-lg" />
                    ) : (
                      <section className="relative">
                        {/* The editor */}
                        <RichTextPlugin
                          contentEditable={
                            <div ref={onRef}>
                              <ContentEditable className="relative outline-none w-full px-2 h-full py-4" />
                            </div>
                          }
                          placeholder={
                            <span className="pointer-events-none absolute top-4 mt-px left-2 text-muted-foreground w-full h-full">
                              Try mentioning a user with @
                            </span>
                          }
                          ErrorBoundary={LexicalErrorBoundary}
                        />

                        {/* Click and drag editor blocks by their handle */}
                        {floatingAnchorElem ? (
                          <DraggableBlockPlugin
                            anchorElem={floatingAnchorElem}
                          />
                        ) : null}

                        {/* Text modification and AI toolbar */}
                        <FloatingToolbar />
                      </section>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <PreserveSelectionPlugin />
          <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
        </LiveblocksPlugin>
      </div>
    </LexicalComposer>
  );
}
