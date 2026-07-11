"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home,
  Video,
  Activity,
  ListVideo,
  Users,
  UploadCloud,
  Blocks,
  Sparkles,
  Hash,
  BarChart2,
  Users2,
  Star,
  Settings,
  Menu,
  ChevronLeft,
  Gift
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const mainNavItems = [
  { name: "Home", href: "/", icon: Home },
  { 
    name: "Meetings", 
    href: "/notebook", 
    icon: Video,
    subItems: [
      { name: "My Meetings", href: "/notebook?tab=my", icon: Hash },
      { name: "All Meetings", href: "/notebook?tab=all", icon: Hash },
      { name: "Shared Meetings", href: "/notebook?tab=shared", icon: Hash },
    ]
  },
  { name: "Meeting Status", href: "/status", icon: Activity },
  { name: "Playlist", href: "/playlist", icon: ListVideo },
  { name: "Contacts", href: "/contacts", icon: Users },
  { name: "Uploads", href: "/uploads", icon: UploadCloud },
];

const secondaryNavItems = [
  { name: "Integrations", href: "/integrations", icon: Blocks, badge: "NEW" },
  { name: "AI Apps", href: "/ai-apps", icon: Sparkles },
  { name: "Topic Tracker", href: "/topics", icon: Hash },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
];

const bottomNavItems = [
  { name: "Team", href: "/team", icon: Users2 },
  { name: "Upgrade", href: "/upgrade", icon: Star },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const NavItem = ({ item }: { item: any }) => {
    const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
    const [isExpanded, setIsExpanded] = useState(isActive || item.name === "Meetings");

    return (
      <div className="flex flex-col">
        <Link 
          href={item.href}
          onClick={(e) => {
            if (item.subItems) {
              setIsExpanded(!isExpanded);
            }
          }}
          className={cn(
            "flex items-center justify-between px-3 py-2.5 rounded-md transition-colors group relative",
            isActive && !item.subItems
              ? "bg-slate-800 text-white" 
              : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
          )}
          title={collapsed ? item.name : undefined}
        >
          <div className="flex items-center gap-3">
            {isActive && !item.subItems && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full" />
            )}
            <item.icon size={18} className={cn("shrink-0", isActive ? "text-blue-400" : "text-slate-400 group-hover:text-slate-300")} />
            {!collapsed && <span className="font-medium text-sm">{item.name}</span>}
          </div>
          {!collapsed && item.badge && (
            <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
              {item.badge}
            </span>
          )}
        </Link>
        
        {!collapsed && item.subItems && isExpanded && (
          <div className="flex flex-col mt-1 mb-2 ml-4 border-l border-slate-700/50 pl-2 gap-0.5">
            {item.subItems.map((sub: any) => {
               // checking if the current URL has the query param tab
               // Since we can't easily read search params in a layout component without useSearchParams (which requires suspense),
               // we'll just style them generally for now, or match on pathname.
               // Actually, `usePathname` doesn't include query params.
               // For a visual approximation, we can highlight it on click or just style them all neutrally.
               return (
                <Link 
                  key={sub.name}
                  href={sub.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
                >
                  <sub.icon size={14} className="shrink-0 opacity-70" />
                  <span className="font-medium text-[13px]">{sub.name}</span>
                </Link>
               )
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside 
      className={cn(
        "bg-[#1A1F2C] text-white flex flex-col transition-all duration-300 relative border-r border-slate-800 print:hidden",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Area */}
      <div className="h-16 flex items-center px-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap w-full">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shrink-0">
            <span className="font-bold text-white text-lg leading-none">F</span>
          </div>
          {!collapsed && <span className="font-semibold text-lg tracking-tight">fireflies.ai</span>}
        </div>
      </div>

      {/* Collapse Toggle */}
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 bg-slate-800 rounded-full p-1 border border-slate-700 hover:bg-slate-700 text-slate-300 z-50 shadow-md"
      >
        {collapsed ? <Menu size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col py-4 custom-scrollbar">
        <nav className="flex flex-col gap-0.5 px-2 mb-4">
          {mainNavItems.map(item => <NavItem key={item.name} item={item} />)}
        </nav>
        
        <div className="h-px bg-slate-800/50 mx-4 mb-4" />
        
        <nav className="flex flex-col gap-0.5 px-2 mb-4">
          {secondaryNavItems.map(item => <NavItem key={item.name} item={item} />)}
        </nav>

        <div className="h-px bg-slate-800/50 mx-4 mb-4" />

        <nav className="flex flex-col gap-0.5 px-2">
          {bottomNavItems.map(item => <NavItem key={item.name} item={item} />)}
        </nav>
      </div>

      {/* Referral Box */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-800 bg-[#222836] shrink-0">
          <div className="flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center mb-2">
              <Gift size={20} className="text-yellow-500" />
            </div>
            <h4 className="text-sm font-semibold text-white mb-1">Refer and get $5</h4>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              Get $5 when someone signs up using your referral link.
            </p>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2 rounded-lg transition-colors">
              Refer
            </button>
          </div>
        </div>
      )}
      
      {collapsed && (
        <div className="p-4 border-t border-slate-800 shrink-0 flex justify-center">
          <button className="w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center text-white transition-colors">
            <Gift size={16} />
          </button>
        </div>
      )}
    </aside>
  );
}