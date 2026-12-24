import { Onboarding } from "../../../../../../components/studio/onboarding";

export const metadata = { title: "Brand setup · Client Studio" };

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const { id } = await params;
  const { step } = await searchParams;
  return <Onboarding clientId={id.replace(/[^\w]/g, "")} initialStep={Number(step) || 0} />;
}
