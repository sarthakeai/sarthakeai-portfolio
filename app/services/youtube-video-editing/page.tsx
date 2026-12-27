import { notFound } from "next/navigation";
import { serviceMetadata } from "../../service-metadata";
import { ServicePageView } from "../../ServicePageView";
import { getServiceOffering } from "../../services-data";

const service = getServiceOffering("youtube-video-editing");
export const metadata = service ? serviceMetadata(service) : undefined;

export default function YouTubeVideoEditingPage() {
  if (!service) notFound();
  return <ServicePageView service={service} />;
}
