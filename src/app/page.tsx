import { MediaDashboard } from "@/components/media-dashboard";
import { getCampaignRecordsFromSheet } from "@/lib/google-sheets";

export const revalidate = 300;

export default async function Home() {
  const campaignRecords = await getCampaignRecordsFromSheet();

  return <MediaDashboard campaignRecords={campaignRecords} />;
}
