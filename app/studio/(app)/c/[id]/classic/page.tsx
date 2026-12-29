import { Workspace } from "../../../../../../components/workspace";

export const metadata = { title: "Classic editor · Client Studio" };

/** The previous builder, kept for what the React workspace doesn't do yet (image libraries, sheet import, menu items). */
export default async function ClassicEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const safe = id.replace(/[^\w]/g, "");
  return <Workspace title="Client Studio" legacyPath="/_legacy/studio/index.html" hash={`#/c/${safe}`} />;
}
