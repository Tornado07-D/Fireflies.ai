const fs = require('fs');
const path = require('path');

const pageConfigs = [
  { dir: 'integrations', icon: 'Blocks', title: 'Integrations', text: 'Zoom, Google Meet, and CRM integrations are coming soon!' },
  { dir: 'team', icon: 'Users2', title: 'Team Collaboration', text: 'Team sharing and collaboration tools are coming soon!' },
  { dir: 'status', icon: 'Activity', title: 'Meeting Status', text: 'Live meeting status and real-time transcription tracking is coming soon!' },
  { dir: 'playlist', icon: 'ListVideo', title: 'Playlists', text: 'Curated meeting playlists and soundbite collections are coming soon!' },
  { dir: 'contacts', icon: 'Users', title: 'Contacts', text: 'Contact management and CRM syncing is coming soon!' },
  { dir: 'ai-apps', icon: 'Sparkles', title: 'AI Apps', text: 'Advanced AI applications, magic soundbites, and prompt studio are coming soon!' },
  { dir: 'topics', icon: 'Hash', title: 'Topic Tracker', text: 'Topic tracking and conversation trend analysis are coming soon!' },
  { dir: 'analytics', icon: 'BarChart2', title: 'Analytics', text: 'Advanced meeting analytics and team insights are coming soon!' },
  { dir: 'upgrade', icon: 'Star', title: 'Upgrade Plan', text: 'Premium subscription plans and billing management are coming soon!' }
];

const baseDir = path.join(__dirname, 'src', 'app');

pageConfigs.forEach(config => {
  const dirPath = path.join(baseDir, config.dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  
  const content = `"use client";
import { ${config.icon} } from "lucide-react";

export default function ${config.title.replace(/\s+/g, '')}Page() {
  return (
    <div className="flex flex-1 h-full items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white border border-slate-200 rounded-xl shadow-sm max-w-sm">
        <div className="w-16 h-16 bg-blue-50 flex items-center justify-center rounded-full mx-auto mb-4">
          <${config.icon} className="h-8 w-8 text-blue-500" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">${config.title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">${config.text}</p>
      </div>
    </div>
  );
}
`;

  fs.writeFileSync(path.join(dirPath, 'page.tsx'), content);
  console.log('Created tailored page:', config.dir);
});
