import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("long-form");

export default function LongFormPlanPage() {
  return <PricingPlanPageView slug="long-form" />;
}
