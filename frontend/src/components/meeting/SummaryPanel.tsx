import { useState, useRef, useEffect } from "react";
import { MeetingDetail, ActionItem } from "@/types";
import { ChevronDown, ChevronUp, CheckCircle2, Circle, Sparkles, FileText, Target, ListTodo, Plus, Trash2, Loader2, Edit2, Send, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateActionItem, createActionItem, deleteActionItem } from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiBaseUrl } from "@/lib/config";

interface Props {
  meeting: MeetingDetail;
}

export default function SummaryPanel({ meeting }: Props) {
  const queryClient = useQueryClient();
  const [openSections, setOpenSections] = useState({
    chat: false,
    summary: true,
    actionItems: true,
    topics: true
  });
  
  const [chatQuery, setChatQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'ai', text: string}[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  
  const [isAddingAI, setIsAddingAI] = useState(false);
  const [newAITitle, setNewAITitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when adding
  useEffect(() => {
    if (isAddingAI && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAddingAI]);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // --- Mutations ---
  const toggleActionItemMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string, completed: boolean }) => updateActionItem(id, { completed }),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['meeting', meeting.id] });
      const previous = queryClient.getQueryData<MeetingDetail>(['meeting', meeting.id]);
      if (previous) {
        queryClient.setQueryData(['meeting', meeting.id], {
          ...previous,
          action_items: previous.action_items.map(ai => 
            ai.id === variables.id ? { ...ai, completed: variables.completed } : ai
          )
        });
      }
      return { previous };
    },
    onError: (err, variables, context) => {
      if (context?.previous) queryClient.setQueryData(['meeting', meeting.id], context.previous);
      toast.error("Failed to update action item");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['meeting', meeting.id] })
  });

  const addActionItemMutation = useMutation({
    mutationFn: (title: string) => createActionItem(meeting.id, { title, completed: false }),
    onSuccess: () => {
      setNewAITitle("");
      setIsAddingAI(false);
      queryClient.invalidateQueries({ queryKey: ['meeting', meeting.id] });
      toast.success("Action item added");
    },
    onError: () => toast.error("Failed to add action item")
  });

  const deleteActionItemMutation = useMutation({
    mutationFn: (id: string) => deleteActionItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting', meeting.id] });
      toast.success("Action item deleted");
    },
    onError: () => toast.error("Failed to delete action item")
  });

  const editActionItemMutation = useMutation({
    mutationFn: ({ id, title }: { id: string, title: string }) => updateActionItem(id, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting', meeting.id] });
    },
    onError: () => toast.error("Failed to edit action item")
  });

  // --- Handlers ---
  const handleToggleActionItem = (item: ActionItem) => {
    toggleActionItemMutation.mutate({ id: item.id, completed: !item.completed });
  };

  const handleAddSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newAITitle.trim()) {
      addActionItemMutation.mutate(newAITitle.trim());
    } else if (e.key === 'Escape') {
      setIsAddingAI(false);
      setNewAITitle("");
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteActionItemMutation.mutate(id);
  };

  const handleEditTitle = (item: ActionItem) => {
    const newTitle = prompt("Edit action item:", item.title);
    if (newTitle && newTitle !== item.title) {
      editActionItemMutation.mutate({ id: item.id, title: newTitle });
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;
    
    const userQ = chatQuery.trim();
    setChatHistory(prev => [...prev, { role: 'user', text: userQ }]);
    setChatQuery("");
    setIsChatting(true);
    
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/meetings/${meeting.id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userQ })
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(prev => [...prev, { role: 'ai', text: data.answer }]);
      }
    } catch (err) {
      toast.error("Failed to get answer");
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#111319] border-l border-slate-200 dark:border-slate-800 transition-colors">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-slate-50 dark:bg-[#111319] z-10 flex items-center gap-2 text-slate-800 dark:text-slate-200 shadow-sm transition-colors">
        <Sparkles size={18} className="text-blue-500" />
        <h2 className="font-semibold text-lg">Smart Notes</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 print:overflow-visible">
        
        {/* Ask AI Chat */}
        <div className="bg-white dark:bg-[#1A1F2C] rounded-xl border border-slate-200 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <button 
            onClick={() => toggleSection('chat')}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 hover:from-purple-500/20 hover:to-blue-500/20 transition-colors"
          >
            <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100">
              <MessageSquare size={16} className="text-purple-500" />
              Ask AI
            </div>
            {openSections.chat ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
          </button>
          
          {openSections.chat && (
            <div className="flex flex-col border-t border-slate-100 dark:border-slate-800 h-64">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatHistory.length === 0 && (
                  <p className="text-xs text-slate-400 text-center mt-4">Ask anything about this meeting!</p>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={cn("text-sm p-2 rounded-lg max-w-[90%]", msg.role === 'user' ? "bg-blue-50 dark:bg-blue-900/30 ml-auto" : "bg-slate-50 dark:bg-slate-800")}>
                    {msg.text}
                  </div>
                ))}
                {isChatting && (
                  <div className="text-sm p-2 rounded-lg bg-slate-50 dark:bg-slate-800 w-16 flex justify-center">
                    <Loader2 size={14} className="animate-spin text-slate-400" />
                  </div>
                )}
              </div>
              <form onSubmit={handleChatSubmit} className="p-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <input 
                  type="text" 
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
                />
                <button type="submit" disabled={isChatting || !chatQuery.trim()} className="p-1.5 bg-purple-500 text-white rounded-lg disabled:opacity-50">
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Executive Summary */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#1A1F2C] shadow-sm transition-colors print:break-inside-avoid">
          <div className="p-4 flex items-center justify-between bg-slate-50 dark:bg-[#222836] border-b border-slate-200 dark:border-slate-800 transition-colors" onClick={() => toggleSection('summary')}>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
              <FileText size={16} className="text-blue-500" />
              Executive Summary
            </div>
            <ChevronDown size={16} className="text-slate-400" />
          </div>
          {openSections.summary && (
            <div className="p-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {meeting.summary}
            </div>
          )}
        </div>

        {/* Action Items */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#1A1F2C] shadow-sm transition-colors print:break-inside-avoid print:mt-4">
          <div className="p-4 flex items-center justify-between bg-slate-50 dark:bg-[#222836] border-b border-slate-200 dark:border-slate-800 transition-colors" onClick={() => toggleSection('actionItems')}>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
              <CheckCircle2 size={16} className="text-green-500" />
              Action Items
              <span className="text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full ml-2">
                {meeting.action_items?.filter((a: any) => !a.completed).length || 0} open
              </span>
            </div>
            <ChevronDown size={16} className="text-slate-400" />
          </div>
          {openSections.actionItems && (
            <div className="border-t border-slate-100 dark:border-slate-800 p-2">
              <div className="space-y-1">
                {meeting.action_items.map(item => (
                  <div key={item.id} className="group flex items-start gap-3 p-2 hover:bg-slate-50 dark:hover:bg-[#222836]/50 rounded-lg transition-colors">
                    <button 
                      onClick={() => handleToggleActionItem(item)}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-500 transition-colors focus:outline-none"
                    >
                      {item.completed ? <CheckCircle2 size={18} className="text-green-500" /> : <Circle size={18} />}
                    </button>
                    
                    <span 
                      onDoubleClick={() => handleEditTitle(item)}
                      className={cn(
                        "text-sm flex-1 transition-all cursor-text",
                        item.completed ? "text-slate-400 dark:text-slate-500 line-through" : "text-slate-700 dark:text-slate-300"
                      )}
                      title="Double click to edit"
                    >
                      {item.title}
                    </span>
                    
                    <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-all">
                      <button 
                        onClick={() => handleEditTitle(item)}
                        className="p-1 text-slate-400 hover:text-blue-500 transition-colors rounded"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, item.id)}
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors rounded"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                {isAddingAI && (
                  <div className="flex items-start gap-3 p-2 bg-blue-50/50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900">
                    <Circle size={18} className="text-blue-300 dark:text-blue-500 mt-0.5 shrink-0" />
                    <input 
                      ref={inputRef}
                      type="text"
                      value={newAITitle}
                      onChange={(e) => setNewAITitle(e.target.value)}
                      onKeyDown={handleAddSubmit}
                      onBlur={() => setIsAddingAI(false)}
                      placeholder="Type action item and press Enter"
                      className="text-sm flex-1 bg-transparent border-none outline-none text-slate-700 dark:text-slate-300 placeholder:text-blue-300 dark:placeholder:text-blue-500/50"
                    />
                    {addActionItemMutation.isPending && <Loader2 size={14} className="animate-spin text-blue-500 mt-1" />}
                  </div>
                )}
              </div>

              {!isAddingAI && (
                <button 
                  onClick={() => setIsAddingAI(true)}
                  className="flex items-center gap-2 text-sm text-blue-500 font-medium p-2 mt-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors w-full"
                >
                  <Plus size={16} /> Add Action Item
                </button>
              )}
            </div>
          )}
        </div>

        {/* Topics / Outline */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#1A1F2C] shadow-sm transition-colors print:break-inside-avoid print:mt-4">
          <div className="p-4 flex items-center justify-between bg-slate-50 dark:bg-[#222836] border-b border-slate-200 dark:border-slate-800 transition-colors" onClick={() => toggleSection('topics')}>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
              <Target size={16} className="text-purple-500" />
              Topics
            </div>
            <ChevronDown size={16} className="text-slate-400" />
          </div>
          
          {openSections.topics && (
            <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="space-y-3">
                {meeting.topics.map((topic, i) => (
                  <div key={topic.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5"></div>
                      {i !== meeting.topics.length - 1 && <div className="w-px h-full bg-slate-200 dark:bg-slate-700 my-1"></div>}
                    </div>
                    <div className="pb-3">
                      <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200">{topic.title}</h4>
                      <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mt-1 inline-block">
                        {Math.floor(topic.start_timestamp / 60).toString().padStart(2, '0')}:{(topic.start_timestamp % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}