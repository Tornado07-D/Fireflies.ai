import { Construction, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex-1 bg-slate-50 dark:bg-[#111319] h-full flex flex-col items-center justify-center p-8 text-center transition-colors">
      <div className="w-20 h-20 bg-blue-100 dark:bg-[#222836] rounded-full flex items-center justify-center mb-6 shadow-sm border border-blue-200 dark:border-slate-800">
        <Construction className="text-blue-600 dark:text-blue-500" size={40} />
      </div>
      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-3">{title}</h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
        This feature is currently under development and will be available in a future release. 
        Thank you for your patience!
      </p>
      <Link 
        href="/"
        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors font-medium shadow-sm"
      >
        <ArrowLeft size={18} />
        Return to Dashboard
      </Link>
    </div>
  );
}