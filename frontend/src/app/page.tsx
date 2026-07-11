import DashboardClient from "@/components/dashboard/DashboardClient";
import { getMeetings } from "@/services/api";

export const dynamic = 'force-dynamic';

export default async function Dashboard({ searchParams, favoritesOnly = false }: any) {
  // Fetch initial meetings on the server to completely eliminate loading states
  const initialMeetings = await getMeetings({ 
    ...(favoritesOnly ? { favorites: true } : {}),
    sort_by: "newest", date_filter: "", duration_filter: "", participant: "", title: "" 
  });
  
  return <DashboardClient initialMeetings={initialMeetings} favoritesOnly={favoritesOnly} />;
}
