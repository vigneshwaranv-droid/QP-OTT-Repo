import { Workspace } from "../../../../../components/workspace";
import { StudioWorkspace } from "../../../../../components/studio/workspace/studio-workspace";

export const metadata = { title: "Client Studio" };

export default async function ClientBuilderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ present?: string }>;
}) {
  const { id } = await params;
  const { present } = await searchParams;
  const safe = id.replace(/[^\w]/g, "");
  // Preview still uses the classic present mode; designing happens in the React workspace.
  if (present) return <Workspace title="Client Studio" legacyPath="/_legacy/studio/index.html" hash={`#/c/${safe}/present`} />;
  return <StudioWorkspace clientId={safe} />;
}
