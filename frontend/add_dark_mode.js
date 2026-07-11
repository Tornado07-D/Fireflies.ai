const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;

      // Safe replacements
      content = content.replace(/bg-white([^a-zA-Z0-9_-])/g, 'bg-white dark:bg-[#1A1F2C]$1');
      content = content.replace(/bg-slate-50([^a-zA-Z0-9_-])/g, 'bg-slate-50 dark:bg-[#222836]$1');
      content = content.replace(/text-slate-800([^a-zA-Z0-9_-])/g, 'text-slate-800 dark:text-slate-100$1');
      content = content.replace(/text-slate-900([^a-zA-Z0-9_-])/g, 'text-slate-900 dark:text-slate-50$1');
      content = content.replace(/border-slate-200([^a-zA-Z0-9_-])/g, 'border-slate-200 dark:border-slate-700/50$1');
      content = content.replace(/border-slate-100([^a-zA-Z0-9_-])/g, 'border-slate-100 dark:border-slate-800$1');
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated dark mode classes for:', fullPath);
      }
    }
  }
}

processDir(path.join(__dirname, 'src'));
