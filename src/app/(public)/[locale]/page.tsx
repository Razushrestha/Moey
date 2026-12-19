import { getPosts } from "@/lib/data/cached";
import { Hero } from "@/components/home/hero";
import { PromiseSection } from "@/components/home/promise-section";
import { ChapterSection } from "@/components/home/chapter-section";
import { DayTimeline } from "@/components/home/day-timeline";
import { ElephantProfiles } from "@/components/home/elephant-profiles";
import { CampaignHighlight } from "@/components/home/campaign-highlight";
import { AmountsImpact } from "@/components/home/amounts-impact";
import { TrustBlock } from "@/components/home/trust-block";
import { LatestNews } from "@/components/home/latest-news";
import { VisitVolunteer } from "@/components/home/visit-volunteer";

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <>
      <Hero />
      <PromiseSection />
      <ElephantProfiles />
      <DayTimeline />
      <CampaignHighlight />
      <AmountsImpact />
      <TrustBlock />
      <LatestNews posts={posts} />
      <VisitVolunteer />
      <ChapterSection />
    </>
  );
}
