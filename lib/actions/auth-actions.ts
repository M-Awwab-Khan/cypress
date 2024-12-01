"use server";
import { FormSchema, LoginSchema } from "@/lib/types";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function actionLoginUser({
  email,
  password,
}: z.infer<typeof LoginSchema>) {
  const supabase = await createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email as string,
    password: password as string,
  });
  if (error) {
    console.log("error while logging in");
    return { error: "Invalid email or password" };
  }
  return { data };
}

export async function actionSignUpUser({
  email,
  fullName,
  password,
}: z.infer<typeof FormSchema>) {
  const supabase = await createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs

  const { data, error } = await supabase.auth.signUp({
    email: email as string,
    password: password as string,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}api/auth/callback`,
      data: {
        full_name: fullName as string,
      },
    },
  });
  if (error) {
    console.log("error while signing up");
    return { error: "User already registered" };
  }
  return { data };
}

export async function actionSignOutUser() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
