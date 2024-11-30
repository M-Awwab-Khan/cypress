"use client";
import React, {
  createContext,
  Dispatch,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { File, Folder, Workspace } from "../supabase/supabase.types";
import { usePathname } from "next/navigation";
import { getFiles } from "../supabase/queries";

export type appFoldersType = Folder & { files: File[] | [] };
export type appWorkspacesType = Workspace & { folders: appFoldersType[] | [] };

interface AppState {
  workspaces: appWorkspacesType[] | [];
}

type Action =
  | {
      type: "SET_WORKSPACES";
      payload: { workspaces: appWorkspacesType[] | [] };
    }
  | { type: "ADD_WORKSPACE"; payload: appWorkspacesType }
  | { type: "DELETE_WORKSPACE"; payload: string }
  | {
      type: "UPDATE_WORKSPACE";
      payload: { workspace: Partial<appWorkspacesType>; workspaceId: string };
    }
  | {
      type: "SET_FILES";
      payload: { workspaceId: string; files: File[] | []; folderId: string };
    }
  | {
      type: "SET_FOLDERS";
      payload: { workspaceId: string; folders: appFoldersType[] | [] };
    }
  | {
      type: "ADD_FOLDER";
      payload: { workspaceId: string; folder: appFoldersType };
    }
  | {
      type: "DELETE_FOLDER";
      payload: { workspaceId: string; folderId: string };
    }
  | {
      type: "UPDATE_FOLDER";
      payload: {
        workspaceId: string;
        folderId: string;
        folder: Partial<appFoldersType>;
      };
    }
  | {
      type: "UPDATE_FILE";
      payload: {
        workspaceId: string;
        folderId: string;
        fileId: string;
        file: Partial<File>;
      };
    }
  | {
      type: "ADD_FILE";
      payload: {
        workspaceId: string;
        folderId: string;
        file: File;
      };
    }
  | {
      type: "DELETE_FILE";
      payload: {
        workspaceId: string;
        folderId: string;
        fileId: string;
      };
    }
  | {
      type: "DELETE FOLDER";
      payload: {
        workspaceId: string;
        folderId: string;
      };
    };

const initialState: AppState = {
  workspaces: [],
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case "SET_WORKSPACES":
      return { ...state, workspaces: action.payload.workspaces };
    case "ADD_WORKSPACE":
      return { ...state, workspaces: [...state.workspaces, action.payload] };
    case "DELETE_WORKSPACE":
      return {
        ...state,
        workspaces: state.workspaces?.filter(
          (workspace) => workspace.id !== action.payload
        ),
      };
    case "UPDATE_WORKSPACE":
      return {
        ...state,
        workspaces: state.workspaces.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? { ...workspace, ...action.payload.workspace }
            : workspace
        ),
      };
    case "SET_FILES":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.map((folder) =>
                  folder.id === action.payload.folderId
                    ? { ...folder, files: action.payload.files }
                    : folder
                ),
              }
            : workspace
        ),
      };
    case "SET_FOLDERS":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: action.payload.folders.sort(
                  (a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime()
                ),
              }
            : workspace
        ),
      };
    case "ADD_FOLDER":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: [...workspace.folders, action.payload.folder].sort(
                  (a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime()
                ),
              }
            : workspace
        ),
      };
    case "UPDATE_FOLDER":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.map((folder) =>
                  folder.id === action.payload.folderId
                    ? { ...folder, ...action.payload.folder }
                    : folder
                ),
              }
            : workspace
        ),
      };
    case "UPDATE_FILE":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.map((folder) =>
                  folder.id === action.payload.folderId
                    ? {
                        ...folder,
                        files: folder.files.map((file) =>
                          file.id === action.payload.fileId
                            ? { ...file, ...action.payload.file }
                            : file
                        ),
                      }
                    : folder
                ),
              }
            : workspace
        ),
      };
    case "ADD_FILE":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.map((folder) =>
                  folder.id === action.payload.folderId
                    ? {
                        ...folder,
                        files: [...folder.files, action.payload.file],
                      }
                    : folder
                ),
              }
            : workspace
        ),
      };

    case "DELETE_FILE":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.map((folder) =>
                  folder.id === action.payload.folderId
                    ? {
                        ...folder,
                        files: folder.files.filter(
                          (file) => file.id !== action.payload.fileId
                        ),
                      }
                    : folder
                ),
              }
            : workspace
        ),
      };

    case "DELETE_FOLDER":
      return {
        ...state,
        workspaces: state.workspaces?.map((workspace) =>
          workspace.id === action.payload.workspaceId
            ? {
                ...workspace,
                folders: workspace.folders?.filter(
                  (folder) => folder.id !== action.payload.folderId
                ),
              }
            : workspace
        ),
      };
    default:
      return initialState;
  }
};

const AppStateContext = createContext<
  | {
      state: AppState;
      dispatch: Dispatch<Action>;
      workspaceId: string | undefined;
      folderId: string | undefined;
      fileId: string | undefined;
    }
  | undefined
>(undefined);

interface AppStateProviderProps {
  children: React.ReactNode;
}

const AppStateProvider: React.FC<AppStateProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const pathname = usePathname();

  const workspaceId = useMemo(() => {
    const urlSegments = pathname?.split("/").filter(Boolean);
    if (urlSegments) if (urlSegments.length > 1) return urlSegments[1];
  }, [pathname]);

  const folderId = useMemo(() => {
    const urlSegments = pathname?.split("/").filter(Boolean);
    if (urlSegments) if (urlSegments.length > 2) return urlSegments[2];
  }, [pathname]);

  const fileId = useMemo(() => {
    const urlSegments = pathname?.split("/").filter(Boolean);
    if (urlSegments) if (urlSegments.length > 3) return urlSegments[3];
  }, [pathname]);

  useEffect(() => {
    if (!folderId || !workspaceId) return;
    const fetchFiles = async () => {
      const { error: filesError, data } = await getFiles(folderId);
      if (filesError) {
        console.error(filesError);
        return;
      }
      if (!data) return;
      dispatch({
        type: "SET_FILES",
        payload: { workspaceId, files: data, folderId },
      });
    };
    fetchFiles();
  }, [folderId, workspaceId]);

  useEffect(() => {
    console.log("App State Changed", state);
  }, [state]);

  return (
    <AppStateContext.Provider
      value={{ state, dispatch, workspaceId, folderId, fileId }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return context;
};

export default AppStateProvider;
