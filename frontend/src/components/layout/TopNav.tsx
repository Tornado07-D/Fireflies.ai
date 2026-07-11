"use client";

import { Search, Bell, Plus, Mic, Sparkles, Loader2, Calendar, Moon, Sun } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import CreateMeetingModal from "../meeting/CreateMeetingModal";
import { searchMeetings } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function TopNav() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchMeetings(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setShowDropdown(false);
      if (searchQuery.trim()) {
        router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      } else {
        router.push(`/`);
      }
    }
  };

  // Helper to format breadcrumb from pathname
  const getPageTitle = () => {
    if (pathname === '/') return 'Home';
    if (pathname.startsWith('/meeting/')) return 'Meeting Status';
    if (pathname === '/uploads') return 'Uploads';
    const path = pathname.split('/')[1];
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <>
      <header className="h-[60px] bg-white dark:bg-[#1A1F2C] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 z-10 relative transition-colors print:hidden">
        
        {/* Left: Page Title */}
        <div className="w-48 font-semibold text-slate-800 text-base hidden md:block">
          {getPageTitle()}
        </div>

        {/* Center: Global Search */}
        <div className="flex-1 max-w-xl flex justify-center">
          <div className="relative group w-full" ref={dropdownRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onKeyDown={handleSearchSubmit}
              placeholder="Search by title or keyword.."
              className="w-full bg-slate-100 dark:bg-[#111319] hover:bg-slate-200/60 dark:hover:bg-[#111319]/80 focus:bg-white dark:focus:bg-[#1A1F2C] focus:ring-1 focus:ring-blue-500 focus:border-blue-500 rounded border border-transparent pl-9 pr-4 py-1.5 text-sm text-slate-700 dark:text-slate-300 outline-none transition-all duration-200"
            />

            {/* Live Search Dropdown */}
            {showDropdown && searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50 max-h-96 flex flex-col">
                <div className="overflow-y-auto flex-1 p-2">
                  {isLoading ? (
                    <div className="flex items-center justify-center p-6 text-slate-400">
                      <Loader2 className="animate-spin mr-2" size={18} />
                      <span className="text-sm">Searching...</span>
                    </div>
                  ) : searchResults && searchResults.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {searchResults.slice(0, 5).map(meeting => (
                        <Link 
                          key={meeting.id} 
                          href={`/meeting/${meeting.id}`}
                          onClick={() => setShowDropdown(false)}
                          className="flex flex-col p-2 rounded hover:bg-slate-50 transition-colors"
                        >
                          <span className="font-medium text-slate-800 text-sm line-clamp-1">{meeting.title}</span>
                          <div className="flex items-center text-xs text-slate-500 mt-1">
                            <Calendar size={12} className="mr-1" /> {formatDate(meeting.date)}
                          </div>
                        </Link>
                      ))}
                      {searchResults.length > 5 && (
                        <Link 
                          href={`/search?q=${encodeURIComponent(searchQuery)}`}
                          onClick={() => setShowDropdown(false)}
                          className="text-center p-2 text-xs font-medium text-blue-600 hover:bg-blue-50 border-t border-slate-100 mt-1 rounded"
                        >
                          View all {searchResults.length} results
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-sm text-slate-500">No results found.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center justify-end w-[450px] gap-3">
          
          <button className="flex items-center gap-1.5 bg-[#9352F7] hover:bg-[#8244E3] text-white px-3 py-1.5 rounded text-xs font-medium transition-colors shadow-sm whitespace-nowrap">
            <Sparkles size={14} />
            Get AI Credits
          </button>

          <button className="flex items-center gap-1 border border-blue-600 text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap">
            Invite Team
          </button>

          <div className="flex items-center gap-1 ml-1 text-slate-500">
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"
              title="Add Meeting"
            >
              <Plus size={18} />
            </button>
            <button 
              className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"
              title="Record Audio"
            >
              <Mic size={18} />
            </button>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors relative"
              title="Notifications"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-6 top-[60px] mt-1 w-72 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">Notifications</h3>
                  </div>
                  <div className="p-8 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3">
                      <Bell className="text-slate-400" size={24} />
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 font-medium">You're all caught up!</p>
                    <p className="text-slate-500 text-sm mt-1">No new notifications.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-[#222836] rounded text-slate-600 dark:text-slate-400 transition-colors ml-1"
              title="Toggle Dark Mode"
            >
              {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <div className="w-[18px] h-[18px]" />}
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200 mx-1"></div>

          {/* Relocated Profile */}
          <div className="w-8 h-8 rounded-full border border-slate-200 overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-100 transition-all shrink-0">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User Profile" className="w-full h-full bg-slate-50" />
          </div>
        </div>
      </header>

      {/* Add Meeting Modal */}
      {isCreateModalOpen && (
        <CreateMeetingModal onClose={() => setIsCreateModalOpen(false)} />
      )}
    </>
  );
}