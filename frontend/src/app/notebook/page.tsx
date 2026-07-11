"use client";

import { useQuery } from "@tanstack/react-query";
import { getMeetings, MeetingFilters } from "@/services/api";
import MeetingCard from "@/components/MeetingCard";
import { BookOpen, Filter, ArrowDownWideNarrow } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function NotebookContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as "my" | "all" | "shared" | null;
  
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [activeTab, setActiveTab] = useState<"my" | "all" | "shared">(tabParam || "my");

  // Sync tab state when URL changes
  useEffect(() => {
    if (tabParam && ["my", "all", "shared"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [filters, setFilters] = useState<MeetingFilters>({
    sort_by: "newest",
    date_filter: "",
    duration_filter: "",
    participant: "",
    title: "",
  });

  const { data: meetings, isLoading, isError } = useQuery({
    queryKey: ['meetings', filters],
    queryFn: () => getMeetings(filters),
  });

  const handleFilterChange = (key: keyof MeetingFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const myMeetings = meetings?.slice(0, 4) || [];
  const allMeetings = meetings || [];
  const sharedMeetings = meetings?.filter(m => !m.is_favorite) || []; // Just mock data for now

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            {activeTab === 'my' ? 'My Meetings' : activeTab === 'all' ? 'All Meetings' : 'Shared Meetings'}
            <BookOpen className="text-blue-500" size={20} />
          </h1>
          <p className="text-slate-500 mt-1">
            Review your AI-generated notes, summaries, and action items.
          </p>
        </div>
        
        <div className="flex items-center gap-3 relative">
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
                        className={`text-left px-4 py-2 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-[#222836] dark:text-slate-300 ${filters.sort_by === option.id ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 font-medium' : 'text-slate-700'}`}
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

      <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <button 
          onClick={() => setActiveTab('my')}
          className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeTab === 'my' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          My Meetings
        </button>
        <button 
          onClick={() => setActiveTab('all')}
          className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          All Meetings
        </button>
        <button 
          onClick={() => setActiveTab('shared')}
          className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeTab === 'shared' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          Shared Meetings
        </button>
      </div>

      <div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-64 bg-slate-100 dark:bg-[#1A1F2C] rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTab === 'my' && (myMeetings.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-500">No meetings found.</div>
            ) : myMeetings.map((meeting: any) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            )))}
            
            {activeTab === 'all' && (allMeetings.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-500">No meetings found.</div>
            ) : allMeetings.map((meeting: any) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            )))}
            
            {activeTab === 'shared' && (sharedMeetings.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-500">No meetings found.</div>
            ) : sharedMeetings.map((meeting: any) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            )))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Notebook() {
  return (
    <Suspense fallback={
      <div className="p-8 max-w-7xl mx-auto w-full">
        <div className="animate-pulse h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4 mb-4"></div>
        <div className="animate-pulse h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mb-8"></div>
      </div>
    }>
      <NotebookContent />
    </Suspense>
  );
}