import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("retainer");

export default function RetainerPlanPage() {
  return <PricingPlanPageView slug="retainer" />;
}
