// Upisuje javnu adresu igre: node tools/adresa.mjs korisnicko-ime [ime-repozitorijuma]
import { readFileSync, writeFileSync } from 'node:fs';
const [nalog, repo = 'zirko'] = process.argv.slice(2);
if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(nalog || '') || !/^[\w.-]+$/.test(repo)) { console.error('Upotreba: node tools/adresa.mjs korisnicko-ime [ime-repozitorijuma]'); process.exit(1); }
const p = f => new URL('../' + f, import.meta.url), adresa = `https://${nalog.toLowerCase()}.github.io/${repo}/`;
const cfg = JSON.parse(readFileSync(p('zirko.config.json'), 'utf8')); cfg.adresa = adresa; writeFileSync(p('zirko.config.json'), JSON.stringify(cfg, null, 2) + '\n');
for (const f of ['README.md', 'README.en.md']) writeFileSync(p(f), readFileSync(p(f), 'utf8').replace(/\*\*\[(▶ \w+)\]\([^)]*\)\*\*/, (_, t) => `**[${t}](${adresa})**`));
await import('./build.mjs'); console.log('Adresa je ' + adresa);
