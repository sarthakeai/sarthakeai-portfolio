import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("hybrid");

export default function HybridPlanPage() {
  return <PricingPlanPageView slug="hybrid" />;
}
