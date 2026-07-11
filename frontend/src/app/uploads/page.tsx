"use client";

import { useState, useRef } from "react";
import { UploadCloud, FileType, CheckCircle, AlertCircle, X, Loader2, Music, Video, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { uploadFile } from "@/services/api";

export default function UploadsPage() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (f: File) => {
    const validTypes = ['text/plain', 'text/vtt', 'application/json', 'audio/mpeg', 'audio/wav', 'audio/mp3', 'video/mp4'];
    const validExtensions = ['.txt', '.vtt', '.json', '.mp3', '.wav', '.mp4'];
    
    const hasValidType = validTypes.includes(f.type);
    const hasValidExtension = validExtensions.some(ext => f.name.toLowerCase().endsWith(ext));
    
    if (!hasValidType && !hasValidExtension) {
      toast.error("Invalid file format. Please upload a .txt, .vtt, .json, .mp3, .wav, or .mp4 file.");
      return false;
    }
    
    // Max size 50MB
    if (f.size > 50 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 50MB.");
      return false;
    }
    
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async () => {
    if (!file) return;

    // Check if it's an audio/video file
    const ext = file.name.split('.').pop()?.toLowerCase();
    const isMedia = ['mp3', 'wav', 'mp4'].includes(ext || '');

    if (isMedia) {
      toast.info("We are building it currently thankyou for patience and kindky upload .txt , .vtt or json files", {
        position: 'top-center',
        duration: 5000
      });
      return;
    }
    
    setIsUploading(true);
    setProgress(10);
    setStatusText("Uploading file...");
    
    try {
      // Simulate progress for UI purposes (backend doesn't support streaming progress yet)
      const progressInterval = setInterval(() => {
        setProgress(p => {
          if (p >= 90) return 90;
          return p + 5;
        });
        
        setStatusText(prev => {
          if (progress > 30 && progress < 70) return "Transcribing media...";
          if (progress >= 70) return "Generating AI summary & action items...";
          return prev;
        });
      }, 800);

      const meeting = await uploadFile(file);
      
      clearInterval(progressInterval);
      setProgress(100);
      setStatusText("Complete!");
      
      toast.success("File processed successfully!");
      
      // Redirect to the new meeting
      setTimeout(() => {
        router.push(`/meeting/${meeting.id}`);
      }, 1000);
      
    } catch (error) {
      setIsUploading(false);
      setProgress(0);
      setStatusText("");
      toast.error("Failed to process file. Please try again.");
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['mp3', 'wav', 'm4a'].includes(ext || '')) return <Music className="text-blue-500" size={32} />;
    if (['mp4', 'mov', 'avi'].includes(ext || '')) return <Video className="text-blue-500" size={32} />;
    return <FileText className="text-blue-500" size={32} />;
  };

  return (
    <div className="p-8 max-w-4xl mx-auto w-full h-full flex flex-col items-center justify-center">
      
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-3">Upload Audio, Video or Transcripts</h1>
        <p className="text-slate-500 dark:text-slate-400">
          We will automatically transcribe media files and extract smart summaries, action items, and topics.
        </p>
      </div>

      <div className="w-full max-w-2xl bg-white dark:bg-[#1A1F2C] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
        
        {!file && !isUploading && (
          <div 
            className={`w-full border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
              dragActive 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-[#222836]'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input 
              ref={inputRef}
              type="file" 
              className="hidden" 
              accept=".txt,.vtt,.json,.mp3,.wav,.mp4"
              onChange={handleChange}
            />
            
            <div className="w-16 h-16 bg-blue-100 dark:bg-[#222836] rounded-full flex items-center justify-center mb-4">
              <UploadCloud className="text-blue-600 dark:text-blue-500" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-1">Click or drag file to this area to upload</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Support for a single or bulk upload. Strictly prohibit from uploading company data or other band files.
            </p>
            
            <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1"><FileText size={14} /> .TXT, .VTT, .JSON</span>
              <span className="flex items-center gap-1"><Music size={14} /> .MP3, .WAV</span>
              <span className="flex items-center gap-1"><Video size={14} /> .MP4</span>
            </div>
          </div>
        )}

        {file && !isUploading && (
          <div className="animate-in fade-in zoom-in duration-300">
            <div className="flex items-center justify-between p-4 border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl mb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white dark:bg-[#222836] rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                  {getFileIcon(file.name)}
                </div>
                <div>
                  <h4 className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1">{file.name}</h4>
                  <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
              <button 
                onClick={() => setFile(null)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <button 
              onClick={handleSubmit}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md shadow-blue-500/20 transition-colors flex items-center justify-center gap-2"
            >
              <UploadCloud size={18} />
              Process File
            </button>
          </div>
        )}

        {isUploading && (
          <div className="animate-in fade-in duration-300 py-8 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 relative mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle 
                  className="text-slate-100 dark:text-slate-800 stroke-current" 
                  strokeWidth="8" 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="transparent"
                ></circle>
                <circle 
                  className="text-blue-500 stroke-current transition-all duration-300 ease-out" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="transparent" 
                  strokeDasharray="251.2" 
                  strokeDashoffset={251.2 - (251.2 * progress) / 100}
                ></circle>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                {progress === 100 ? (
                  <CheckCircle className="text-green-500" size={32} />
                ) : (
                  <span className="text-lg font-bold text-slate-700 dark:text-slate-300">{progress}%</span>
                )}
              </div>
            </div>
            
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
              {progress === 100 ? 'Processing Complete!' : 'Processing File'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm flex items-center justify-center gap-2">
              {progress < 100 && <Loader2 size={14} className="animate-spin" />}
              {statusText}
            </p>
          </div>
        )}

      </div>
    </div>
  );
}