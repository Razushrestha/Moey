import { Hero } from "@/components/home/hero";
import { PromiseSection } from "@/components/home/promise-section";
import { DayTimeline } from "@/components/home/day-timeline";
import { ElephantProfiles } from "@/components/home/elephant-profiles";
import { CampaignHighlight } from "@/components/home/campaign-highlight";
import { AmountsImpact } from "@/components/home/amounts-impact";
import { TrustBlock } from "@/components/home/trust-block";
import { JsonLd } from "@/components/seo/json-ld";
import { faqPage } from "@/lib/seo/json-ld";
import { HOME_FAQS } from "@/lib/seo/faqs";

export default async function HomePage() {
  return (
    <>
      <JsonLd data={faqPage([...HOME_FAQS])} />
      <Hero />
      <PromiseSection />
      <ElephantProfiles />
      <DayTimeline />
      <CampaignHighlight />
      <AmountsImpact />
      <TrustBlock />
    </>
  );
}
