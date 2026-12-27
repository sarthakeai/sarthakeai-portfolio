import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("shorts-pack");

export default function ShortsPackPlanPage() {
  return <PricingPlanPageView slug="shorts-pack" />;
}
