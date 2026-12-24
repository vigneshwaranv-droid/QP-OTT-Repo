import { Workspace } from "../../../../../components/workspace";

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
  return (
    <Workspace
      title="Client Studio"
      legacyPath="/_legacy/studio/index.html"
      hash={`#/c/${safe}${present ? "/present" : ""}`}
    />
  );
}
