/**
 * Packaging single-file (strategia Base64, SR-PKG-01):
 *  1. esbuild compila src/index.ts in un bundle IIFE minificato (IIFE: funziona anche da file://);
 *  2. il bundle è codificato Base64 dentro <script type="text/plain"> (non eseguito dal parser);
 *  3. un bootstrap inline, dopo DOMContentLoaded, decodifica e inietta il codice.
 * Uso: tsx scripts/bundle.ts [--watch] [--serve]
 */
import { build, context, type BuildOptions } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_FILE = resolve(ROOT, 'dist/saponella.html');

export function encodeBase64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64');
}

export function decodeBase64(b64: string): string {
  return Buffer.from(b64, 'base64').toString('utf8');
}

/** Bootstrap inline: ES5, nessuna dipendenza, fallback per browser senza Uint8Array.fromBase64. */
export const BOOTSTRAP = `<script>
(function(){
  function boot(){
    var el=document.getElementById('app-payload');
    if(!el)return;
    var b64=(el.textContent||'').replace(/\\s+/g,''),code;
    var bin=atob(b64);
    if(typeof TextDecoder==='function'){
      var bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(b64):new Uint8Array(bin.length);
      if(typeof Uint8Array.fromBase64!=='function'){for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);}
      code=new TextDecoder().decode(bytes);
    }else{code=decodeURIComponent(escape(bin));}
    var s=document.createElement('script');
    s.textContent=code;
    document.body.appendChild(s);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
</script>`;

const ESBUILD: BuildOptions = {
  entryPoints: [resolve(ROOT, 'src/index.ts')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2020',
  platform: 'browser',
  legalComments: 'none',
  write: false,
};

export async function bundleJs(): Promise<string> {
  const r = await build(ESBUILD);
  const out = r.outputFiles?.[0];
  if (!out) throw new Error('esbuild non ha prodotto output');
  return out.text;
}

export function assembleHtml(shell: string, js: string): string {
  if (!shell.includes('<!--PAYLOAD-->') || !shell.includes('<!--BOOT-->')) {
    throw new Error('index.html: segnaposto <!--PAYLOAD--> o <!--BOOT--> mancanti');
  }
  const payload = `<script id="app-payload" type="text/plain">${encodeBase64(js)}</script>`;
  // funzioni di sostituzione: evitano l'interpretazione di "$&" ecc. nel contenuto
  return shell.replace('<!--PAYLOAD-->', () => payload).replace('<!--BOOT-->', () => BOOTSTRAP);
}

export async function buildHtml(): Promise<string> {
  const shell = readFileSync(resolve(ROOT, 'src/index.html'), 'utf8');
  return assembleHtml(shell, await bundleJs());
}

function writeOut(html: string): void {
  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, html);
  console.log(`scritto ${OUT_FILE} (${(html.length / 1024).toFixed(1)} KiB)`);
}

async function main(): Promise<void> {
  const watch = process.argv.includes('--watch');
  const serve = process.argv.includes('--serve');
  writeOut(await buildHtml());
  if (watch) {
    const ctx = await context({
      ...ESBUILD,
      plugins: [{
        name: 'repack',
        setup(b) {
          b.onEnd((res) => {
            const out = res.outputFiles?.[0];
            if (res.errors.length === 0 && out) {
              writeOut(assembleHtml(readFileSync(resolve(ROOT, 'src/index.html'), 'utf8'), out.text));
            }
          });
        },
      }],
    });
    await ctx.watch();
  }
  if (serve) {
    createServer((_req, res) => {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(readFileSync(OUT_FILE));
    }).listen(3000, '0.0.0.0', () => console.log('dev server su http://localhost:3000'));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  });
}
