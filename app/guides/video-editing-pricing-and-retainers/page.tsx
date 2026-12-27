import { GuideArticleView } from "../../GuideArticleView";
import { guideMetadata } from "../../guide-metadata";
import { getGuideBySlug } from "../../guides-data";

const guide = getGuideBySlug("video-editing-pricing-and-retainers");

export const metadata = guideMetadata(guide);

export default function VideoEditingPricingGuidePage() {
  return <GuideArticleView guide={guide} />;
}
