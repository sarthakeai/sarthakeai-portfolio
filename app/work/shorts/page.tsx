import { notFound } from "next/navigation";
import { getCaseStudy } from "../../case-study-data";
import { caseStudyMetadata } from "../../case-study-metadata";
import { ProjectCaseStudy } from "../../ProjectCaseStudy";

const study = getCaseStudy("short-form-video");

export const metadata = study ? caseStudyMetadata({ ...study, slug: "shorts" }) : undefined;

export default function ShortsPage() {
  if (!study) notFound();
  return <ProjectCaseStudy study={study} routeSlug="shorts" boxedStory displayTitle="Swan Bitcoin & Roxom Short-Form Video Case Study" />;
}
