'use server';

import { Workspace } from "./supabase.types";
import db from "./db";
import { workspaces, files } from "@/migrations/schema";
import { validate } from "uuid";
import { eq } from "drizzle-orm";

export const createWorkspace = async (workspace: Workspace) => {
    try {
        const response = await db.insert(workspaces).values(workspace);
        return {data: null, error: null};
    } catch (error) {
        console.log(error);
        return {data: null, error: 'Error'};
    }
};

export const getFiles = async (folderId: string) => {
    const isValid = validate(folderId);
    if (!isValid) {
        return {data: null, error: 'Invalid folder id'};
    }
    try {
        const results = await db.select()
            .from(files)
            .orderBy(files.createdAt)
            .where(eq(files.folderId, folderId)) as File[] | [];
        return {data: results, error: null};
    } catch (error) {
        console.log(error);
        return {data: null, error: 'Error'};
    }
}
