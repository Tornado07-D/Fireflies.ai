"use client";

import { useQuery } from "@tanstack/react-query";
import { searchMeetings } from "@/services/api";
import MeetingCard from "@/components/MeetingCard";
import { Search, SearchX, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || "";

  const { data: meetings, isLoading, isError } = useQuery({
    queryKey: ['searchPage', query],
    queryFn: () => searchMeetings(query),
    enabled: true,
  });

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Search Results <Search className="text-blue-500" size={20} />
          </h1>
          <p className="text-slate-500 mt-1">
            {query ? `Showing results for "${query}"` : "Enter a search term to find meetings."}
          </p>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20 text-slate-400">
          <Loader2 className="animate-spin mr-2" size={32} />
          <span className="text-lg font-medium">Searching our database...</span>
        </div>
      ) : isError ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100">
          Failed to execute search. Please ensure the backend is running.
        </div>
      ) : meetings?.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-32 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center justify-center"
        >
          <div className="bg-slate-50 p-4 rounded-full mb-4">
            <SearchX className="h-12 w-12 text-slate-300" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No matching data found</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            We couldn't find any meetings, participants, or transcripts matching <span className="font-semibold text-slate-700">"{query}"</span>. 
            Try adjusting your spelling or using different keywords.
          </p>
        </motion.div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {meetings?.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </motion.div>
      )}
      
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    }>
      <SearchResults />
    </Suspense>
  );
}