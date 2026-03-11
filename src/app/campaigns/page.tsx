import { Suspense } from "react";
import { getCampaignRecordsFromSheet } from "@/lib/google-sheets";
import { CampaignsView } from "@/components/campaigns-view";

export const revalidate = 300;

export default async function CampaignsPage() {
  const campaignRecords = await getCampaignRecordsFromSheet();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="flex">
        {/* Main Content Area */}
        <main className="flex-1 w-full flex flex-col min-h-screen relative overflow-hidden">
          <div className="flex-1 overflow-x-hidden overflow-y-auto">
            <div className="max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8">
              <div className="mb-6 lg:mb-8">
                <h1 className="text-2xl font-bold text-slate-900 mb-1 lg:text-3xl">
                  Campanhas
                </h1>
                <p className="text-sm text-slate-500">
                  Acompanhe e filtre os resultados a nível de Ad Set
                </p>
              </div>

              <Suspense fallback={<div className="h-64 flex items-center justify-center">Carregando Campanhas...</div>}>
                 <CampaignsView records={campaignRecords} />
              </Suspense>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
