"use client";

import { useState } from "react";
import { X, Loader2, UserPlus, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMeeting } from "@/services/api";
import { toast } from "sonner";
import { MeetingDetail } from "@/types";

interface Props {
  meeting: MeetingDetail;
  onClose: () => void;
}

export default function EditMeetingModal({ meeting, onClose }: Props) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(meeting.title);
  const [participants, setParticipants] = useState(meeting.participants.map(p => p.name));
  const [newParticipant, setNewParticipant] = useState("");

  const updateMutation = useMutation({
    mutationFn: () => updateMeeting(meeting.id, {
      title,
      participants: participants.map(name => ({ name } as any))
    }),
    onSuccess: () => {
      toast.success("Meeting updated successfully");
      queryClient.invalidateQueries({ queryKey: ['meeting', meeting.id] });
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      onClose();
    },
    onError: () => {
      toast.error("Failed to update meeting");
    }
  });

  const handleAddParticipant = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = newParticipant.trim();
      if (val && !participants.includes(val)) {
        setParticipants([...participants, val]);
        setNewParticipant("");
      }
    }
  };

  const handleRemoveParticipant = (index: number) => {
    const newArr = [...participants];
    newArr.splice(index, 1);
    setParticipants(newArr);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">Edit Meeting Metadata</h2>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Meeting Title</label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q3 Roadmap Planning"
              className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
            />
          </div>

          {/* Participants */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 flex justify-between">
              Participants
              <span className="text-slate-400 font-normal text-xs">{participants.length} total</span>
            </label>
            <div className="flex items-center gap-2 relative">
              <UserPlus className="absolute left-3 text-slate-400" size={16} />
              <input 
                type="text"
                value={newParticipant}
                onChange={(e) => setNewParticipant(e.target.value)}
                onKeyDown={handleAddParticipant}
                placeholder="Type a name and press Enter to add"
                className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl pl-9 pr-4 py-2 text-sm outline-none transition-all"
              />
            </div>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {participants.map((p, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full text-xs font-medium text-slate-700 border border-slate-200">
                  {p}
                  <button 
                    onClick={() => handleRemoveParticipant(i)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {participants.length === 0 && (
                <span className="text-xs text-slate-400 italic">No participants added</span>
              )}
            </div>
          </div>

        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition-colors"
            disabled={updateMutation.isPending}
          >
            Cancel
          </button>
          <button 
            onClick={() => updateMutation.mutate()}
            disabled={!title.trim() || updateMutation.isPending}
            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            {updateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
}