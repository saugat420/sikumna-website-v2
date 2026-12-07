import { redirect } from "next/navigation";

const AMM_RESOURCES_URL = "https://docs.google.com/document/d/1MpRQoNeBITDw5bRFXEeUywcGYaNrXngzEnvXS1TsDjs/edit?tab=t.ptbws68o9v4e";

export default function AmmResourcesRedirectPage() {
  redirect(AMM_RESOURCES_URL);
}
