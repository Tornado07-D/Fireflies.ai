import { Meeting } from "@/types";
import { formatDate, formatTime } from "@/lib/utils";
import Link from "next/link";
import { Users, Clock, Calendar, Sparkles, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { updateMeeting } from "@/services/api";
import { toast } from "sonner";

export default function MeetingCard({ meeting }: { meeting: Meeting }) {
  const [isFavorite, setIsFavorite] = useState(meeting.is_favorite);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the meeting page
    e.stopPropagation();
    try {
      await updateMeeting(meeting.id, { is_favorite: !isFavorite });
      setIsFavorite(!isFavorite);
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
    } catch (error) {
      toast.error("Failed to update favorite status");
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link href={`/meeting/${meeting.id}`} className="block h-full">
        <div className="bg-white dark:bg-[#1A1F2C] rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all h-full flex flex-col">
          
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg line-clamp-1 mr-2">{meeting.title}</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={toggleFavorite}
                className={`p-1.5 rounded-md shrink-0 transition-colors ${isFavorite ? 'bg-yellow-50 text-yellow-500 hover:bg-yellow-100 dark:bg-yellow-900/30 dark:hover:bg-yellow-900/50' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 dark:bg-[#222836] dark:hover:bg-slate-700'}`}
              >
                <Star size={16} className={isFavorite ? "fill-current" : ""} />
              </button>
              <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-1.5 rounded-md shrink-0">
                <Sparkles size={16} />
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 line-clamp-2 flex-1">
            {meeting.summary}
          </p>

          <div className="mt-auto flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Calendar size={14} className="text-slate-400" />
                <span>{formatDate(meeting.date)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-slate-400" />
                <span>{formatTime(meeting.duration)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users size={14} className="text-slate-400" />
                <span>{meeting.participants?.length || 0}</span>
              </div>
            </div>
          </div>

        </div>
      </Link>
    </motion.div>
  );
}
