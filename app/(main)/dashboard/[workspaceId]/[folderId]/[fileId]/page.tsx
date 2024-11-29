import { Room } from "../../Room";
import { Editor } from "@/components/text-editor/Editor";
import { getFileDetails } from "@/lib/supabase/queries";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { NavActions } from "@/components/sidebar/nav-actions";
import { Avatars } from "@/components/text-editor/Avatars";
import Breadcrumbs from "@/components/global/breadcrumbs";

export default async function Page({ params }: { params: { fileId: string } }) {
  const { data, error } = await getFileDetails(params.fileId);
  console.log(data, error);
  return (
    <Room
      workspaceId={params.fileId}
      storage={{
        title: data[0].title,
      }}
    >
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumbs docType="file" docId={data[0].id} />
        </div>
        <div className="flex gap-2 ml-auto px-3">
          <Avatars />
          <NavActions />
        </div>
      </header>
      <Editor docType="file" docId={params.fileId} docDetails={data[0] || {}} />
    </Room>
  );
}
