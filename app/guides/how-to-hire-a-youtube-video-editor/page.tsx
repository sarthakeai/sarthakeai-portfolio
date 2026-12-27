import { GuideArticleView } from "../../GuideArticleView";
import { guideMetadata } from "../../guide-metadata";
import { getGuideBySlug } from "../../guides-data";

const guide = getGuideBySlug("how-to-hire-a-youtube-video-editor");

export const metadata = guideMetadata(guide);

export default function HowToHireYouTubeEditorGuidePage() {
  return <GuideArticleView guide={guide} />;
}
