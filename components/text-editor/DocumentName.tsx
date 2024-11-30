"use client";

import {
  useBroadcastEvent,
  useEventListener,
  useMutation,
  useStorage,
} from "@liveblocks/react/suspense";
import {
  ChangeEvent,
  useCallback,
  KeyboardEvent,
  useEffect,
  useRef,
} from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_NORMAL,
  KEY_ARROW_UP_COMMAND,
} from "lexical";
import TextareaAutosize from "react-textarea-autosize";
import { usePageLinks } from "../hooks/usePageLinks";
import { useAppState } from "@/lib/providers/state-provider";
import {
  updateFile,
  updateFolder,
  updateWorkspace,
} from "@/lib/supabase/queries";
import { useMemo } from "react";

// Title is stored in Liveblocks Storage, part of Realtime APIs
export function DocumentName({
  docId,
  docType,
}: {
  docId: string;
  docType: "workspace" | "folder" | "file";
}) {
  const title = useStorage((root) => root.title);
  const [editor] = useLexicalComposerContext();
  const { state, dispatch, workspaceId, folderId, fileId } = useAppState();
  const timeoutRef = useRef<NodeJS.Timeout>();
  const { mutate } = usePageLinks();
  const broadcast = useBroadcastEvent();
  const changeTitle = useMutation(({ storage }, title: string) => {
    storage.set("title", title);
  }, []);

  useEventListener(({ event }) => {
    if (event.type === "UPDATE_TITLE") {
      changeTitle(event.payload.title);
    }
    if (event.type === "UPDATE_WORKSPACE") {
      dispatch({
        type: "UPDATE_WORKSPACE",
        payload: {
          workspaceId: event.payload.workspaceId,
          workspace: event.payload.workspace,
        },
      });
    } else if (event.type === "UPDATE_FOLDER") {
      dispatch({
        type: "UPDATE_FOLDER",
        payload: {
          folderId: event.payload.folderId,
          folder: event.payload.folder,
          workspaceId: event.payload.workspaceId,
        },
      });
    } else if (event.type === "UPDATE_FILE") {
      dispatch({
        type: "UPDATE_FILE",
        payload: {
          fileId: event.payload.fileId,
          file: event.payload.file,
          folderId: event.payload.folderId,
          workspaceId: event.payload.workspaceId,
        },
      });
    }
  });
  // Update title and update page links 0.4s after final change
  const handleChange = useMutation(
    ({ storage }, e: ChangeEvent<HTMLTextAreaElement>) => {
      storage.set("title", e.target.value);

      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        mutate();
      }, 400);
    },
    []
  );

  const handleBlur = async () => {
    if (docType === "workspace") {
      dispatch({
        type: "UPDATE_WORKSPACE",
        payload: { workspaceId: docId, workspace: { title } },
      });
      broadcast({
        type: "UPDATE_WORKSPACE",
        payload: { workspaceId: docId, workspace: { title } },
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
            type: "UPDATE_WORKSPACE",
            payload: {
              workspaceId,
              workspace: { title },
            },
          }),
        }
      );
      const { data, error } = await updateWorkspace({ title }, docId);
      console.log(data, error);
    }
    if (docType === "folder") {
      dispatch({
        type: "UPDATE_FOLDER",
        payload: { folderId: docId, folder: { title }, workspaceId },
      });
      broadcast({
        type: "UPDATE_FOLDER",
        payload: { folderId: docId, folder: { title }, workspaceId },
      });

      fetch("https://api.liveblocks.io/v2/rooms/sidebar-room/broadcast_event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_LIVEBLOCKS_SECRET_KEY}`,
        },
        body: JSON.stringify({
          type: "UPDATE_FOLDER",
          payload: {
            folderId,
            folder: { title },
            workspaceId,
          },
        }),
      });
      const { data, error } = await updateFolder({ title }, docId);
      console.log(data, error);
    }
    if (docType === "file") {
      dispatch({
        type: "UPDATE_FILE",
        payload: { fileId: docId, file: { title }, folderId, workspaceId },
      });
      broadcast({
        type: "UPDATE_FILE",
        payload: { fileId: docId, file: { title }, folderId, workspaceId },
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
            file: { title },
            folderId,
            workspaceId,
          },
        }),
      });
      const { data, error } = await updateFile({ title }, docId);
      console.log(data, error);
    }
  };
  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // Go to editor when down arrow pressed
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Prevent multi-line with enter
    if (e.key === "Enter") {
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowDown") {
      setTimeout(() => editor._rootElement?.focus());
    }
  }, []);

  // Go to input when up arrow pressed in first position of editor
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  useUpArrowAtTopListener(() => {
    inputRef.current?.focus();
  });

  return (
    <TextareaAutosize
      ref={inputRef}
      value={title}
      onBlur={handleBlur}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      className="text-4xl font-bold outline-none px-2 block w-full resize-none overflow-hidden dark:bg-background"
    />
  );
}

function useUpArrowAtTopListener(callback: () => void) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerCommand(
      KEY_ARROW_UP_COMMAND,
      (event: KeyboardEvent) => {
        const selection = $getSelection();
        if ($isRangeSelection(selection) && selection.isCollapsed()) {
          const topElement = selection.anchor
            .getNode()
            .getTopLevelElementOrThrow();
          const firstChild = topElement.getParentOrThrow().getFirstChild();

          // Check if the anchor node is the first child and at the start
          if (topElement.is(firstChild) && selection.anchor.offset === 0) {
            callback();
            event.preventDefault();
            return true;
          }
        }
        return false;
      },
      COMMAND_PRIORITY_NORMAL
    );
  }, [editor]);
}
