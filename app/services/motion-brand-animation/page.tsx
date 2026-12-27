import { notFound } from "next/navigation";
import { serviceMetadata } from "../../service-metadata";
import { ServicePageView } from "../../ServicePageView";
import { getServiceOffering } from "../../services-data";

const service = getServiceOffering("motion-brand-animation");
export const metadata = service ? serviceMetadata(service) : undefined;

export default function MotionBrandAnimationServicePage() {
  if (!service) notFound();
  return <ServicePageView service={service} />;
}
