import { notFound } from "next/navigation";
import { getCaseStudy } from "../../case-study-data";
import { caseStudyMetadata } from "../../case-study-metadata";
import { ProjectCaseStudy } from "../../ProjectCaseStudy";

const study = getCaseStudy("xiaomi-13-pro-review");
export const metadata = study ? caseStudyMetadata(study) : undefined;

export default function XiaomiCaseStudyPage() {
  if (!study) notFound();
  return <ProjectCaseStudy study={study} displayTitle="Xiaomi 13 Pro YouTube Long-Form Review Case Study" />;
}
