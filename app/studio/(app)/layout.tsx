import { StudioGate } from "../../../components/studio/session";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <StudioGate>{children}</StudioGate>;
}
