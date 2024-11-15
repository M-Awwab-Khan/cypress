import { createClient } from "@/lib/supabase/server";
import db from "@/lib/supabase/db";
import { redirect } from "next/navigation";
import DashboardSetup from "@/components/dashboard/dashboard-setup";

const DashboardPage = async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/login");
  }

  const workspace = await db.query.workspaces.findFirst({
    where: (workspace, { eq }) => eq(workspace.workspaceOwner, data.user.id),
  });

  if (!workspace) {
    return (
      <div className="bg-background h-screen w-screen flex justify-center items-center">
        <DashboardSetup user={data.user} subscription={null} />
      </div>
    );
  }

  redirect(`/dashboard/${workspace.id}`);
};
export default DashboardPage;
