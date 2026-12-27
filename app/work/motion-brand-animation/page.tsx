import { notFound } from "next/navigation";
import { getCaseStudy } from "../../case-study-data";
import { caseStudyMetadata } from "../../case-study-metadata";
import { ProjectCaseStudy } from "../../ProjectCaseStudy";

const study = getCaseStudy("motion-brand-animation");
export const metadata = study ? caseStudyMetadata(study) : undefined;

export default function MotionBrandAnimationCaseStudyPage() {
  if (!study) notFound();
  return <ProjectCaseStudy study={study} displayTitle="Bitcoin Treasuries, HashrateUp & Swan 2D Motion Case Study" />;
}
