"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, Upload, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import { getApiBaseUrl } from "@/lib/config";

interface Props {
  onClose: () => void;
}

type AIStatus = "idle" | "transcribing" | "extracting" | "summarizing" | "success";

export default function CreateMeetingModal({ onClose }: Props) {
  const [transcriptText, setTranscriptText] = useState("");
  const [status, setStatus] = useState<AIStatus>("idle");
  const router = useRouter();

  const handleProcess = async () => {
    if (!transcriptText.trim()) {
      toast.error("Please paste a transcript to process.");
      return;
    }

    // Step 1: Simulate uploading & analyzing audio/text
    setStatus("transcribing");
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Step 2: Simulate NLP extraction
    setStatus("extracting");
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 3: Simulate LLM Summarization
    setStatus("summarizing");

    try {
      // Actually hit the backend to create the structured data
      const res = await axios.post(`${getApiBaseUrl()}/api/meetings/process`, {
        raw_text: transcriptText
      });
      
      setStatus("success");
      await new Promise(resolve => setTimeout(resolve, 800));
      toast.success("Meeting processed successfully!");
      onClose();
      router.push(`/meeting/${res.data.id}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to process meeting.");
      setStatus("idle");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Sparkles size={16} />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">Add New Meeting</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            disabled={status !== "idle"}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {status === "idle" ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Paste your raw meeting transcript below. Our AI assistant will automatically structure it, assign speakers, extract action items, and generate an executive summary.
              </p>
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                placeholder="Speaker 1: Hi everyone, let's get started...&#10;Speaker 2: Sounds good. I will update the spreadsheet."
                className="w-full h-64 p-4 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono text-slate-700 resize-none transition-all"
              />
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center space-y-8">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-blue-500">
                  {status === "success" ? <CheckCircle2 size={32} className="text-green-500" /> : <Sparkles size={32} className="animate-pulse" />}
                </div>
              </div>

              <div className="space-y-3 w-64">
                <StatusRow active={status === "transcribing" || status === "extracting" || status === "summarizing" || status === "success"} done={status !== "transcribing" && status !== "idle"} text="Parsing Transcript" />
                <StatusRow active={status === "extracting" || status === "summarizing" || status === "success"} done={status !== "extracting" && status !== "transcribing" && status !== "idle"} text="Extracting Action Items" />
                <StatusRow active={status === "summarizing" || status === "success"} done={status === "success"} text="Generating Executive Summary" />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {status === "idle" && (
          <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleProcess}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2 shadow-sm shadow-blue-500/20"
            >
              <Sparkles size={16} />
              Process with AI
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

function StatusRow({ active, done, text }: { active: boolean, done: boolean, text: string }) {
  return (
    <div className={`flex items-center gap-3 transition-opacity duration-300 ${active ? "opacity-100" : "opacity-30"}`}>
      {done ? (
        <CheckCircle2 size={18} className="text-green-500" />
      ) : active ? (
        <Loader2 size={18} className="text-blue-500 animate-spin" />
      ) : (
        <div className="w-[18px] h-[18px] rounded-full border-2 border-slate-300"></div>
      )}
      <span className={`text-sm font-medium ${done ? "text-slate-700" : active ? "text-blue-600" : "text-slate-500"}`}>
        {text}
      </span>
    </div>
  );
}
