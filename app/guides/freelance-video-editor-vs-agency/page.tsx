import { GuideArticleView } from "../../GuideArticleView";
import { guideMetadata } from "../../guide-metadata";
import { getGuideBySlug } from "../../guides-data";

const guide = getGuideBySlug("freelance-video-editor-vs-agency");

export const metadata = guideMetadata(guide);

export default function FreelanceVsAgencyGuidePage() {
  return <GuideArticleView guide={guide} />;
}
