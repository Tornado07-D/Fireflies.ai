"use client";

import { useQuery } from "@tanstack/react-query";
import { getMeetings, MeetingFilters } from "@/services/api";
import MeetingCard from "@/components/MeetingCard";
import { Sparkles, Filter, ArrowDownWideNarrow, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Meeting } from "@/types";
import Link from "next/link";

export default function DashboardClient({ 
  initialMeetings,
  favoritesOnly = false 
}: { 
  initialMeetings: Meeting[];
  favoritesOnly?: boolean;
}) {
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const [filters, setFilters] = useState<MeetingFilters>({
    ...(favoritesOnly ? { favorites: true } : {}),
    sort_by: "newest",
    date_filter: "",
    duration_filter: "",
    participant: "",
    title: "",
  });

  const { data: meetings, isLoading, isError } = useQuery({
    queryKey: ['meetings', filters],
    queryFn: () => getMeetings(filters),
    initialData: initialMeetings,
  });

  const handleFilterChange = (key: keyof MeetingFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            {favoritesOnly ? "Favorites" : "Your Meetings"} 
            <Sparkles className={favoritesOnly ? "text-yellow-500" : "text-blue-500"} size={20} />
          </h1>
          <p className="text-slate-500 mt-1">
            {favoritesOnly ? "Your starred meetings and important notes." : "Review your AI-generated notes, summaries, and action items."}
          </p>
        </div>
        
        <div className="flex items-center gap-3 relative">
          <Link href="/uploads" className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            <Plus size={16} /> Add New
          </Link>
          
          <div className="relative">
            <button 
              onClick={() => setShowFilter(!showFilter)}
              className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${showFilter ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-[#222836] dark:border-slate-700 dark:text-slate-300' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1A1F2C] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222836]'}`}
            >
              <Filter size={16} /> Filter
            </button>
            <AnimatePresence>
              {showFilter && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-20 overflow-hidden p-4 flex flex-col gap-3"
                >
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Title</label>
                    <input 
                      type="text" 
                      placeholder="Search title..."
                      value={filters.title || ""}
                      onChange={(e) => handleFilterChange('title', e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Participant</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      value={filters.participant || ""}
                      onChange={(e) => handleFilterChange('participant', e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Date</label>
                    <select 
                      value={filters.date_filter || ""}
                      onChange={(e) => handleFilterChange('date_filter', e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Any Time</option>
                      <option value="today">Today</option>
                      <option value="this_week">This Week</option>
                      <option value="this_month">This Month</option>
                    </select>
                  </div>
                  <button 
                    onClick={() => {
                      setFilters({ ...filters, title: "", participant: "", date_filter: "" });
                    }}
                    className="mt-2 text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline text-center"
                  >
                    Clear Filters
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowSort(!showSort)}
              className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${showSort ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-[#222836] dark:border-slate-700 dark:text-slate-300' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1A1F2C] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222836]'}`}
            >
              <ArrowDownWideNarrow size={16} /> Sort
            </button>
            <AnimatePresence>
              {showSort && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-20 overflow-hidden"
                >
                  <div className="flex flex-col py-1">
                    {[
                      { id: 'newest', label: 'Newest First' },
                      { id: 'oldest', label: 'Oldest First' },
                      { id: 'longest', label: 'Longest First' },
                      { id: 'shortest', label: 'Shortest First' }
                    ].map(option => (
                      <button
                        key={option.id}
                        onClick={() => {
                          handleFilterChange('sort_by', option.id);
                          setShowSort(false);
                        }}
                        className={`text-left px-4 py-2 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-[#222836] dark:text-slate-300 ${filters.sort_by === option.id ? 'bg-blue-50 text-blue-700 dark:bg-[#222836] font-medium' : 'text-slate-700'}`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-64 bg-slate-100 dark:bg-[#1A1F2C] rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-12 text-red-500">Failed to load meetings. Make sure the backend is running.</div>
      ) : meetings?.length === 0 ? (
        <div className="text-center py-12 text-slate-500">No meetings found. Upload a transcript to get started!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meetings?.map((meeting: any) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}
    </div>
  );
}
