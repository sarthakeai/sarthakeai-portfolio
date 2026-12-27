import { notFound } from "next/navigation";
import { serviceMetadata } from "../../service-metadata";
import { ServicePageView } from "../../ServicePageView";
import { getServiceOffering } from "../../services-data";

const service = getServiceOffering("bitcoin-crypto-video-editing");
export const metadata = service ? serviceMetadata(service) : undefined;

export default function BitcoinCryptoVideoEditingPage() {
  if (!service) notFound();
  return <ServicePageView service={service} />;
}
