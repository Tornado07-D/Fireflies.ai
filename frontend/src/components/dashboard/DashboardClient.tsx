"use client";

import { useQuery } from "@tanstack/react-query";
import { getMeetings } from "@/services/api";
import MeetingCard from "@/components/MeetingCard";
import { Sparkles, Filter, ArrowDownWideNarrow, Plus, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect, useRef } from "react";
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
  
  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilter(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setShowSort(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Proper State Management
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [participantFilter, setParticipantFilter] = useState("");
  const [participantCount, setParticipantCount] = useState("");
  const [meetingTypeFilter, setMeetingTypeFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(favoritesOnly ? "favorites" : "");
  const [sortBy, setSortBy] = useState("newest");

  // Fetch only once or use initial data, let UI handle the filtering.
  const { data: meetings, isLoading, isError } = useQuery({
    queryKey: ['meetings-all'], 
    queryFn: () => getMeetings(),
    initialData: initialMeetings,
  });

  const processedMeetings = useMemo(() => {
    if (!meetings) return [];
    
    // 1. Start with original dataset untouched
    let result = [...meetings];

    // 2. Search Integration
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m => 
        m.title.toLowerCase().includes(q) || 
        m.summary?.toLowerCase().includes(q) ||
        m.participants?.some(p => p.name.toLowerCase().includes(q))
      );
    }

    // 3. Filters
    // Status
    if (statusFilter === "favorites") {
      result = result.filter(m => m.is_favorite);
    } else if (statusFilter === "recent") {
       const sevenDaysAgo = new Date();
       sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
       result = result.filter(m => new Date(m.date) >= sevenDaysAgo);
    } else if (statusFilter === "archived") {
       // Assuming archived is a mock status for now since no field exists
       result = []; 
    }

    // Date
    if (dateFilter) {
      const now = new Date();
      if (dateFilter === "today") {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        result = result.filter(m => new Date(m.date) >= today);
      } else if (dateFilter === "last_7_days") {
        const last7 = new Date();
        last7.setDate(now.getDate() - 7);
        result = result.filter(m => new Date(m.date) >= last7);
      } else if (dateFilter === "last_30_days") {
        const last30 = new Date();
        last30.setDate(now.getDate() - 30);
        result = result.filter(m => new Date(m.date) >= last30);
      } else if (dateFilter === "this_month") {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        result = result.filter(m => new Date(m.date) >= startOfMonth);
      }
    }

    // Participant Name
    if (participantFilter.trim()) {
      const pSearch = participantFilter.toLowerCase();
      result = result.filter(m => m.participants?.some(p => p.name.toLowerCase().includes(pSearch)));
    }
    
    // Participant Count
    if (participantCount) {
      const count = parseInt(participantCount);
      if (count === 1) result = result.filter(m => m.participants?.length === 1);
      else if (count === 2) result = result.filter(m => m.participants?.length === 2);
      else if (count >= 3) result = result.filter(m => m.participants?.length >= 3);
    }

    // Meeting Type
    if (meetingTypeFilter) {
      const mt = meetingTypeFilter.toLowerCase();
      if (mt !== 'other') {
        result = result.filter(m => m.title.toLowerCase().includes(mt));
      } else {
         const standard = ["sprint", "product", "weekly", "sales", "standup"];
         result = result.filter(m => !standard.some(s => m.title.toLowerCase().includes(s)));
      }
    }

    // Duration
    if (durationFilter) {
      if (durationFilter === "<5") {
        result = result.filter(m => m.duration < 300);
      } else if (durationFilter === "5-10") {
        result = result.filter(m => m.duration >= 300 && m.duration <= 600);
      } else if (durationFilter === ">10") {
        result = result.filter(m => m.duration > 600);
      }
    }

    // 4. Sorting
    result.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortBy === "oldest") {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === "az") {
        return a.title.localeCompare(b.title);
      } else if (sortBy === "za") {
        return b.title.localeCompare(a.title);
      } else if (sortBy === "shortest") {
        return a.duration - b.duration;
      } else if (sortBy === "longest") {
        return b.duration - a.duration;
      } else if (sortBy === "fewest_participants") {
        return (a.participants?.length || 0) - (b.participants?.length || 0);
      } else if (sortBy === "most_participants") {
        return (b.participants?.length || 0) - (a.participants?.length || 0);
      }
      return 0;
    });

    return result;
  }, [meetings, searchQuery, dateFilter, participantFilter, participantCount, meetingTypeFilter, durationFilter, statusFilter, sortBy]);

  const activeFilterCount = [
    dateFilter, participantFilter, participantCount, meetingTypeFilter, durationFilter, 
    (statusFilter && (!favoritesOnly || statusFilter !== "favorites") ? statusFilter : "")
  ].filter(Boolean).length;

  const clearFilters = () => {
    setDateFilter("");
    setParticipantFilter("");
    setParticipantCount("");
    setMeetingTypeFilter("");
    setDurationFilter("");
    setStatusFilter(favoritesOnly ? "favorites" : "");
    setSearchQuery("");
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
        
        <div className="flex items-center gap-3 relative flex-wrap">
          <div className="relative flex items-center bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-blue-500 transition-shadow">
            <Search className="ml-3 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search meetings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none py-2 px-3 text-sm w-48 text-slate-700 dark:text-slate-300"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="mr-2 text-slate-400 hover:text-slate-600 transition-colors">
                <X size={14} />
              </button>
            )}
          </div>

          <Link href="/uploads" className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap">
            <Plus size={16} /> Add New
          </Link>
          
          <div className="relative" ref={filterRef}>
            <button 
              onClick={() => setShowFilter(!showFilter)}
              className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${showFilter || activeFilterCount > 0 ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-[#222836] dark:border-slate-700 dark:text-blue-400' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1A1F2C] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222836]'}`}
            >
              <Filter size={16} /> Filter
              {activeFilterCount > 0 && (
                <span className="bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full ml-1">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <AnimatePresence>
              {showFilter && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-20 overflow-y-auto max-h-[80vh] p-4 flex flex-col gap-4"
                >
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">Filters</h3>
                    {activeFilterCount > 0 && (
                      <button onClick={clearFilters} className="text-xs text-blue-600 hover:underline">Clear All</button>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Date</label>
                    <select 
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Any Time</option>
                      <option value="today">Today</option>
                      <option value="last_7_days">Last 7 Days</option>
                      <option value="last_30_days">Last 30 Days</option>
                      <option value="this_month">This Month</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Meeting Type</label>
                    <select 
                      value={meetingTypeFilter}
                      onChange={(e) => setMeetingTypeFilter(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">All Types</option>
                      <option value="sprint">Sprint Planning</option>
                      <option value="product">Product Review</option>
                      <option value="weekly">Weekly Sync</option>
                      <option value="sales">Sales Demo</option>
                      <option value="standup">Engineering Standup</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Duration</label>
                    <select 
                      value={durationFilter}
                      onChange={(e) => setDurationFilter(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Any Duration</option>
                      <option value="<5">Less than 5 minutes</option>
                      <option value="5-10">5–10 minutes</option>
                      <option value=">10">More than 10 minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Participant Names</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      value={participantFilter}
                      onChange={(e) => setParticipantFilter(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase">Participant Count</label>
                    <select 
                      value={participantCount}
                      onChange={(e) => setParticipantCount(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Any Count</option>
                      <option value="1">1 Participant (Solo)</option>
                      <option value="2">2 Participants</option>
                      <option value="3">3+ Participants</option>
                    </select>
                  </div>

                  {!favoritesOnly && (
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase">Status</label>
                      <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-[#222836] border border-slate-200 dark:border-slate-700 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">All Statuses</option>
                        <option value="recent">Recent</option>
                        <option value="favorites">Favorites</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <div className="relative" ref={sortRef}>
            <button 
              onClick={() => setShowSort(!showSort)}
              className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${showSort ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-[#222836] dark:border-slate-700 dark:text-blue-400' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1A1F2C] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222836]'}`}
            >
              <ArrowDownWideNarrow size={16} /> Sort
            </button>
            <AnimatePresence>
              {showSort && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-20 overflow-hidden py-1"
                >
                  {[
                    { id: 'newest', label: 'Newest First' },
                    { id: 'oldest', label: 'Oldest First' },
                    { id: 'az', label: 'A → Z' },
                    { id: 'za', label: 'Z → A' },
                    { id: 'shortest', label: 'Duration (Shortest First)' },
                    { id: 'longest', label: 'Duration (Longest First)' },
                    { id: 'fewest_participants', label: 'Participants (Fewest First)' },
                    { id: 'most_participants', label: 'Participants (Most First)' },
                  ].map(option => (
                    <button
                      key={option.id}
                      onClick={() => {
                        setSortBy(option.id);
                        setShowSort(false);
                      }}
                      className={`block w-full text-left px-4 py-2 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-[#222836] dark:text-slate-300 ${sortBy === option.id ? 'bg-blue-50 text-blue-700 dark:bg-[#222836] font-medium' : 'text-slate-700'}`}
                    >
                      {option.label}
                    </button>
                  ))}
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
      ) : processedMeetings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center">
          <Filter className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">No meetings match your current filters.</h3>
          <p className="text-slate-500 mb-4 text-sm">Try adjusting or clearing your filters to see more results.</p>
          <button onClick={clearFilters} className="text-blue-600 hover:underline font-medium text-sm">
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedMeetings.map((meeting: any) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}
    </div>
  );
}
