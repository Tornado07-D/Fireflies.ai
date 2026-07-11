import { TranscriptSegment } from "@/types";
import { formatTime, cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface Props {
  segments: TranscriptSegment[];
  currentTime: number;
  onSeek: (time: number) => void;
}

const highlightText = (text: string, query: string) => {
  if (!query.trim()) return text;
  
  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, i) => 
    regex.test(part) ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-500/30 text-inherit rounded-sm">{part}</mark> : part
  );
};

export default function TranscriptPanel({ segments, currentTime, onSeek }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [comments, setComments] = useState<Record<string, string[]>>({});
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const activeSegmentRef = useRef<HTMLDivElement>(null);

  const handleAddComment = (segmentId: string) => {
    if (!newComment.trim()) {
      setActiveCommentId(null);
      return;
    }
    setComments(prev => ({
      ...prev,
      [segmentId]: [...(prev[segmentId] || []), newComment.trim()]
    }));
    setNewComment("");
    setActiveCommentId(null);
  };

  // Auto-scroll to active segment
  useEffect(() => {
    if (activeSegmentRef.current) {
      activeSegmentRef.current.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  }, [currentTime]);

  const filteredSegments = segments.filter(s => 
    s.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.speaker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#111319] border-r border-slate-200 dark:border-slate-800 transition-colors">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 shrink-0 transition-colors">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">Transcript</h2>
        
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search transcript..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 dark:bg-[#1A1F2C] border border-slate-200 dark:border-slate-700 rounded-full text-sm outline-none focus:ring-1 focus:ring-blue-500 transition-colors text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 print:overflow-visible print:h-auto">
        {filteredSegments.length > 0 ? filteredSegments.map((segment, index) => {
          
          // Determine if this is the active segment playing
          const nextSegment = segments[index + 1];
          const isActive = currentTime >= segment.timestamp_seconds && 
                           (!nextSegment || currentTime < nextSegment.timestamp_seconds);

          // Get color based on speaker name
          const speakerHash = segment.speaker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const hue = speakerHash % 360;

          return (
            <div 
              key={segment.id} 
              ref={isActive ? activeSegmentRef : null}
              className={cn(
                "group flex gap-4 p-2 -mx-2 rounded-lg transition-colors",
                isActive ? "bg-blue-50/50 dark:bg-blue-900/10" : "hover:bg-slate-50 dark:hover:bg-[#1A1F2C]"
              )}
            >
              {/* Avatar */}
              <div className="shrink-0 pt-1">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white font-medium text-sm shadow-sm"
                  style={{ backgroundColor: `hsl(${hue}, 65%, 55%)` }}
                >
                  {segment.speaker.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{segment.speaker}</span>
                  <button 
                    onClick={() => onSeek(segment.timestamp_seconds)}
                    className="text-xs text-blue-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
                  >
                    {segment.timestamp_label}
                  </button>
                  <button 
                    onClick={() => setActiveCommentId(segment.id)}
                    className="ml-2 text-xs text-slate-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Add Comment"
                  >
                    Reply
                  </button>
                  {isActive && <span className="text-xs text-slate-400 ml-auto md:hidden lg:inline-block">{segment.timestamp_label}</span>}
                </div>
                
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mt-0.5">
                  {highlightText(segment.text, searchQuery)}
                </p>

                {/* Render Comments */}
                {comments[segment.id] && comments[segment.id].map((c, idx) => (
                  <div key={idx} className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-100 dark:border-blue-900/50 text-sm text-slate-700 dark:text-slate-200">
                    <span className="font-semibold text-blue-600 dark:text-blue-400 mr-2">Jane Doe:</span>
                    {c}
                  </div>
                ))}

                {/* Comment Input */}
                {activeCommentId === segment.id && (
                  <div className="mt-2 flex gap-2">
                    <input 
                      type="text" 
                      autoFocus
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment(segment.id);
                        if (e.key === 'Escape') setActiveCommentId(null);
                      }}
                      onBlur={() => handleAddComment(segment.id)}
                      placeholder="Type a comment and press Enter..."
                      className="flex-1 text-sm p-1.5 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-[#1A1F2C]"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        }) : (
          <div className="text-center py-10 text-slate-500 text-sm">
            No matches found for "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
}
