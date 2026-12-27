import { GuideArticleView } from "../../GuideArticleView";
import { guideMetadata } from "../../guide-metadata";
import { getGuideBySlug } from "../../guides-data";

const guide = getGuideBySlug("opus-clip-vs-human-editor");

export const metadata = guideMetadata(guide);

export default function OpusClipVsHumanEditorGuidePage() {
  return <GuideArticleView guide={guide} />;
}
