import {readFileSync,writeFileSync} from 'node:fs';
const id=process.argv[2];
if (!/^G-[A-Z0-9]{6,}$/.test(id || '')) throw Error('Specify a GA4 web measurement ID');
const paths=[...readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/mieru-biology.github.io\/([^<]*)<\/loc>/g)].map(m=>m[1].replace(/(^|\/)$/,'$1index.html'));
if(!paths.length) throw Error('No pages');
const tag='<script defer src="/assets/mieru-ga4.js" data-measurement="'+id+'"></script>';
const changes=new Map();
for (const path of paths) {
  if (!/^[a-zA-Z0-9_/-]+\.html$/.test(path)) throw Error(path);
  const html=readFileSync(path,'utf8');
  if (html.includes(tag)) continue;
  if (!/<meta\s+charset=[^>]+>/i.test(html) || /mieru-ga4\.js|googletagmanager\.com\/gtag/i.test(html)) throw Error('Check '+path);
  changes.set(path,html.replace(/<meta\s+charset=[^>]+>/i,'$&\n'+tag+'\n'));
}
for (const [path,html] of changes) writeFileSync(path,html);
console.log('Pages updated',changes.size);
