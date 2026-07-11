"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMeeting, deleteMeeting } from "@/services/api";
import { useState } from "react";
import TranscriptPanel from "@/components/meeting/TranscriptPanel";
import MediaPlayer from "@/components/meeting/MediaPlayer";
import SummaryPanel from "@/components/meeting/SummaryPanel";
import { ArrowLeft, Share2, MoreHorizontal, Download, Trash2, Edit } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import EditMeetingModal from "@/components/meeting/EditMeetingModal";

export default function MeetingPage({ params }: { params: { id: string } }) {
  const queryClient = useQueryClient();
  const { data: meeting, isLoading, isError } = useQuery({
    queryKey: ['meeting', params.id],
    queryFn: () => getMeeting(params.id),
  });

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const router = useRouter();

  const [showExportMenu, setShowExportMenu] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => deleteMeeting(params.id),
    onSuccess: () => {
      toast.success("Meeting deleted");
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      router.push("/");
    },
    onError: () => {
      toast.error("Failed to delete meeting");
    }
  });

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this meeting? This cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  const handleExport = (format: 'txt' | 'md' | 'pdf') => {
    if (!meeting) return;
    setShowExportMenu(false);
    
    if (format === 'pdf') {
      window.print();
      return;
    }

    let content = "";
    let filename = "";

    if (format === 'md') {
      content = `# ${meeting.title}\n\n**Date:** ${new Date(meeting.date).toLocaleDateString()}\n**Duration:** ${Math.floor(meeting.duration / 60)} minutes\n\n## Summary\n${meeting.summary}\n\n## Action Items\n${meeting.action_items.map((a: any) => `- [${a.completed ? 'x' : ' '}] ${a.title}`).join('\n')}\n\n## Transcript\n\n`;
      content += meeting.transcript_segments.map((s: any) => `**${s.speaker}** [${s.timestamp_label}]:\n${s.text}`).join('\n\n');
      filename = `${meeting.title.replace(/\s+/g, '_')}.md`;
    } else {
      content = `Title: ${meeting.title}\nDate: ${new Date(meeting.date).toLocaleDateString()}\nDuration: ${Math.floor(meeting.duration / 60)} minutes\n\nSUMMARY:\n${meeting.summary}\n\nACTION ITEMS:\n${meeting.action_items.map((a: any) => `- ${a.title}`).join('\n')}\n\nTRANSCRIPT:\n\n`;
      content += meeting.transcript_segments.map((s: any) => `[${s.timestamp_label}] ${s.speaker}: ${s.text}`).join('\n\n');
      filename = `${meeting.title.replace(/\s+/g, '_')}.txt`;
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported as ${format.toUpperCase()} successfully!`);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <div className="w-6 h-6 bg-blue-500 rounded-full animate-ping"></div>
          </div>
          <div className="text-slate-500 font-medium">Loading meeting data...</div>
        </div>
      </div>
    );
  }

  if (isError || !meeting) {
    return (
      <div className="p-8 text-center bg-slate-50 h-full flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Meeting not found</h2>
        <p className="text-slate-500 mb-6">The meeting you are looking for does not exist or failed to load.</p>
        <Link href="/" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#111319] overflow-hidden relative print:bg-white print:overflow-visible transition-colors">
      {/* Header - Fixed Z-Index Context */}
      <header className="h-16 bg-white dark:bg-[#1A1F2C] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 relative z-50 shadow-sm print:hidden transition-colors">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#222836] rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
          <div>
            <h1 className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{meeting.title}</h1>
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span>{new Date(meeting.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>•</span>
              <span>{Math.floor(meeting.duration / 60)} min read</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-[#222836] transition-colors text-sm font-medium">
            <Share2 size={16} />
            Share
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              onBlur={() => setTimeout(() => setShowExportMenu(false), 200)}
              className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-[#222836] transition-colors text-sm font-medium"
            >
              <Download size={16} />
              Export
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 py-1 origin-top-right">
                <button 
                  onClick={() => handleExport('txt')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#222836] transition-colors"
                >
                  Export as TXT
                </button>
                <button 
                  onClick={() => handleExport('md')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#222836] transition-colors"
                >
                  Export as Markdown
                </button>
                <button 
                  onClick={() => handleExport('pdf')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#222836] transition-colors"
                >
                  Export as PDF
                </button>
              </div>
            )}
          </div>
          
          {/* Dropdown container */}
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              onBlur={() => setTimeout(() => setShowMenu(false), 200)}
              className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#222836] rounded-lg transition-colors"
            >
              <MoreHorizontal size={20} />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 py-1 origin-top-right">
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#222836] flex items-center gap-2 transition-colors"
                >
                  <Edit size={14} className="text-blue-500" />
                  Edit Metadata
                </button>
                <div className="h-px bg-slate-100 dark:bg-slate-800 my-1"></div>
                <button 
                  onClick={handleDelete}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                >
                  <Trash2 size={14} />
                  Delete Meeting
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 3-Column Layout */}
      <div className="flex-1 flex flex-row overflow-hidden relative z-0 print:flex-col print:overflow-visible">
        
        {/* Left Column: Transcript */}
        <div className="w-[45%] h-full print:w-full print:h-auto print:mb-8">
          <TranscriptPanel 
            segments={meeting.transcript_segments} 
            currentTime={currentTime}
            onSeek={(time) => {
              setCurrentTime(time);
              setIsPlaying(true);
            }}
          />
        </div>

        {/* Center Column: Media Player */}
        <div className="w-[25%] p-6 bg-slate-50 dark:bg-[#111319] h-full overflow-y-auto print:hidden border-r border-slate-200 dark:border-slate-800 transition-colors">
          <MediaPlayer 
            meetingId={meeting.id}
            duration={meeting.duration}
            currentTime={currentTime}
            onTimeUpdate={setCurrentTime}
            isPlaying={isPlaying}
            onPlayPause={setIsPlaying}
          />
        </div>

        {/* Right Column: AI Summary */}
        <div className="w-[30%] h-full relative z-10 print:w-full print:h-auto">
          <SummaryPanel meeting={meeting} />
        </div>

      </div>

      {isEditModalOpen && (
        <EditMeetingModal 
          meeting={meeting} 
          onClose={() => setIsEditModalOpen(false)} 
        />
      )}
    </div>
  );
}