const fs = require('fs');
const path = require('path');

const pages = ['status', 'playlist', 'contacts', 'ai-apps', 'topics', 'analytics', 'team', 'upgrade', 'integrations'];
const baseDir = path.join(__dirname, 'src', 'app');

pages.forEach(p => {
  const dir = path.join(baseDir, p);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  const title = p.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  const content = `import ComingSoon from '@/components/layout/ComingSoon';

export default function Page() {
  return <ComingSoon title="${title}" />;
}
`;

  fs.writeFileSync(path.join(dir, 'page.tsx'), content);
  console.log('Created:', p);
});
