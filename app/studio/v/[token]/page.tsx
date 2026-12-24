import { Workspace } from "../../../../components/workspace";

export default async function SharedStudioPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <Workspace
      title="Shared app preview"
      legacyPath="/_legacy/studio/index.html"
      token={token}
    />
  );
}
