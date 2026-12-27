import { PricingPlanPageView } from "../../PricingPlanPageView";
import { buildPlanMetadata } from "../../pricing-seo";

export const metadata = buildPlanMetadata("brand-motion");

export default function BrandMotionPlanPage() {
  return <PricingPlanPageView slug="brand-motion" />;
}
