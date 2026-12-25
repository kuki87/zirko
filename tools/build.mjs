// Spaja src/ u jedan HTML fajl.
//   docs/            stranica za GitHub Pages (sa instalacijom i radom bez interneta)
//   dist/zirko.html  isti sadržaj za otvaranje sa diska
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), p = (...a) => join(root, ...a), read = f => readFileSync(p(f), 'utf8');
const cfg = JSON.parse(read('zirko.config.json')), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const moduli = readdirSync(p('src')).filter(f => /^\d+_.*\.js$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
const kod = moduli.map(f => read('src/' + f).trimEnd()).join('\n\n');
if (kod.includes('</script')) throw Error('Kod ne smije sadržavati </script');

const adresa = cfg.adresa ? cfg.adresa.replace(/\/*$/, '/') : '';
if (adresa && !/^https:\/\//.test(adresa)) throw Error('adresa u zirko.config.json mora početi sa https://');
const web = ['<link rel="manifest" href="manifest.webmanifest">', '<link rel="icon" href="ikone/ikona-192.png">', '<link rel="apple-touch-icon" href="ikone/apple-touch-icon.png">',
  '<meta name="apple-mobile-web-app-title" content="Žirko">', `<meta name="description" content="${esc(cfg.opis)}">`,
  '<meta property="og:type" content="website">', '<meta property="og:title" content="Žirko: put do Velikog hrasta">', `<meta property="og:description" content="${esc(cfg.opis)}">`,
  ...(adresa ? [`<meta property="og:url" content="${esc(adresa)}">`, `<meta property="og:image" content="${esc(adresa)}slika.jpg">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">', `<link rel="canonical" href="${esc(adresa)}">`] : [])].join('\n');
const predlozak = read('src/index.predlozak.html'), sastavi = glava => predlozak.replace('<!--GLAVA-->', () => glava).replace('/*KOD*/', () => kod);

rmSync(p('docs'), { recursive: true, force: true }); mkdirSync(p('docs')); mkdirSync(p('dist'), { recursive: true });
cpSync(p('static'), p('docs'), { recursive: true });
const stranica = sastavi(web), oznaka = createHash('sha256').update(stranica).update(read('static/sw.js')).update(read('static/manifest.webmanifest')).digest('hex').slice(0, 12);
writeFileSync(p('docs/index.html'), stranica); writeFileSync(p('docs/sw.js'), read('static/sw.js').replace('__OZNAKA__', oznaka)); writeFileSync(p('docs/.nojekyll'), '');
writeFileSync(p('dist/zirko.html'), sastavi('<link rel="icon" href="data:,">'));
console.log(`Gotovo: ${moduli.length} modula, ${(stranica.length / 1024).toFixed(0)} KB, oznaka ${oznaka}`);
if (!adresa) console.log('Napomena: upiši javnu adresu u zirko.config.json da bi dijeljenje linka imalo sliku.');
