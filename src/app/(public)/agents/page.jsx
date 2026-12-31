import { Suspense } from "react";
import Agents from "@/views/public/Agents";
import AgentsPageSkeleton from "@/components/skeletons/public/AgentsPageSkeleton";
import agentService from "@/services/agentService";

export const dynamic = "force-dynamic";

export default function AgentsPage() {
  return (
    <Suspense fallback={<AgentsPageSkeleton />}>
      <AgentsData />
    </Suspense>
  );
}

async function AgentsData() {
  let agents = [];
  let error = "";

  try {
    const response = await agentService.getPublicAgents();
    if (!response?.success) {
      throw new Error(response?.message || "Unable to load advisors.");
    }
    agents = Array.isArray(response.agents) ? response.agents : [];
  } catch (loadError) {
    error =
      loadError?.data?.message || loadError?.message || "Unable to load advisors.";
  }

  return <Agents agents={agents} error={error} />;
}
