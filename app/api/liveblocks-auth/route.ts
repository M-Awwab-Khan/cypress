import { Liveblocks } from "@liveblocks/node";
import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRandomUser } from "@/database";

// Authenticating your Liveblocks application
// https://liveblocks.io/docs/authentication

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY as string,
});

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  // Get the current user's unique id and info from your database
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  const userData = getRandomUser();
  const { room } = await request.json();

  const { data, error } = await supabase
    .from("users")
    .select()
    .eq("id", user.id);
  if (error || !data) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Create a Liveblocks session for the current user
  // userInfo is made available in Liveblocks presence hooks, e.g. useOthers
  const session = liveblocks.prepareSession(`${user.id}`, {
    userInfo: {
      name: data[0].full_name as string,
      avatar: `https://zhlvgngymsrvfeqiniby.supabase.co/storage/v1/object/public/avatars/${data[0].avatar_url}`,
      color: userData.info.color as string,
    },
  });

  // Use a naming pattern to allow access to rooms with a wildcard
  session.allow(room, session.FULL_ACCESS);

  // Authorize the user and return the result
  const { body, status } = await session.authorize();
  return new Response(body, { status });
}
