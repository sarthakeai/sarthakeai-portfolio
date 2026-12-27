import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("test-edit");

export default function TestEditPlanPage() {
  return <PricingPlanPageView slug="test-edit" />;
}
