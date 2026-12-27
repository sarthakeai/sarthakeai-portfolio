import { GuideArticleView } from "../../GuideArticleView";
import { guideMetadata } from "../../guide-metadata";
import { getGuideBySlug } from "../../guides-data";

const guide = getGuideBySlug("repurpose-bitcoin-podcast-into-shorts");

export const metadata = guideMetadata(guide);

export default function RepurposeBitcoinPodcastGuidePage() {
  return <GuideArticleView guide={guide} />;
}
