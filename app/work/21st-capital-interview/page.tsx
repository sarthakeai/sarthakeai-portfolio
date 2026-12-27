import { notFound } from "next/navigation";
import { getCaseStudy } from "../../case-study-data";
import { caseStudyMetadata } from "../../case-study-metadata";
import { ProjectCaseStudy } from "../../ProjectCaseStudy";

const study = getCaseStudy("21st-capital-interview");
export const metadata = study ? caseStudyMetadata(study) : undefined;

export default function InterviewCaseStudyPage() {
  if (!study) notFound();
  return <ProjectCaseStudy study={study} displayTitle="21st Capital Podcast & Interview Editing Case Study" />;
}
