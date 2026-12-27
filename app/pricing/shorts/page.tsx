import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("shorts");

export default function ShortsPlanPage() {
  return <PricingPlanPageView slug="shorts" />;
}
