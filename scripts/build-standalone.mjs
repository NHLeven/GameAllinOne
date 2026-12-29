import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CSS_FILES = [
  'styles/tokens.css',
  'styles/shell.css',
  'styles/table3d.css',
  'styles/fx3d.css',
  'styles/cardstack3d.css',
  'styles/games/chess.css',
  'styles/games/xiangqi.css',
  'styles/games/caro.css',
  'styles/games/ludo.css',
  'styles/games/reversi.css',
  'styles/games/checkers.css',
  'styles/games/oanquan.css',
  'styles/games/coganh.css',
  'styles/games/cohum.css',
  'styles/games/baucua.css',
  'styles/games/werewolf.css',
  'styles/games/spyfall.css',
  'styles/games/codenames.css',
  'styles/games/uno.css',
  'styles/games/explodingkittens.css',
  'styles/games/monopoly.css',
  'styles/games/catan.css',
  'styles/games/truthordare.css',
  'styles/games/detective.css'
];

const JS_FILES = [
  'src/core/storage.js',
  'src/core/audio.js',
  'src/core/account.js',
  'src/core/room.js',
  'src/core/voice.js',
  'src/core/table3d.js',
  'src/core/fx3d.js',
  'src/core/cardstack3d.js',
  'src/core/models3d.js',
  'src/core/ui.js',
  'src/games/detective.js',
  'src/games/explodingkittens.js',
  'src/games/monopoly.js',
  'src/games/catan.js',
  'src/games/truthordare.js',
  'src/games/ludo.js',
  'src/games/werewolf.js',
  'src/games/spyfall.js',
  'src/games/codenames.js',
  'src/games/uno.js',
  'src/games/oanquan.js',
  'src/games/coganh.js',
  'src/games/cohum.js',
  'src/games/baucua.js',
  'src/games/chess.js',
  'src/games/xiangqi.js',
  'src/games/caro.js',
  'src/games/reversi.js',
  'src/games/checkers.js',
  'src/core/registry.js',
  'src/main.js'
];

function stripImportsAndExports(code, fileLabel) {
  let out = code.replace(/\r\n/g, '\n');

  // Strip top-level ES module import statements (single-line and multi-line)
  out = out.replace(/^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"][^'"]+['"]\s*;?\s*$/gm, (match) => {
    const lineCount = (match.match(/\n/g) || []).length;
    return `/* stripped import from ${fileLabel} */` + '\n'.repeat(lineCount);
  });

  // Strip top-level `export default` -> keep expression/declaration
  out = out.replace(/^export\s+default\s+/gm, '');

  // Strip leading `export ` on top-level declarations (const, let, var, function, async function, class)
  out = out.replace(/^export\s+(?=(?:const|let|var|async\s+function|function|class)\b)/gm, '');

  // Strip standalone `export { ... };` re-exports if any
  out = out.replace(/^export\s*\{[\s\S]*?\}\s*;?\s*$/gm, '');

  return out;
}

async function readRequired(relPath) {
  const abs = path.join(ROOT, relPath);
  return fs.readFile(abs, 'utf8');
}

async function build() {
  const htmlRaw = await readRequired('index.html');

  const cssChunks = [];
  for (const rel of CSS_FILES) {
    const css = await readRequired(rel);
    cssChunks.push(`/* === ${rel} === */\n${css}`);
  }
  const combinedCss = cssChunks.join('\n\n').replace(/<\/style/gi, '<\\/style');

  const jsChunks = [];
  for (const rel of JS_FILES) {
    const js = await readRequired(rel);
    const cleaned = stripImportsAndExports(js, rel);
    jsChunks.push(`/* === ${rel} === */\n${cleaned}`);
  }

  const combinedJs = `(() => {\n  'use strict';\n\n${jsChunks.join('\n\n')}\n})();\n`;

  // Verify the bundled JS parses cleanly without syntax errors
  try {
    new vm.Script(combinedJs, { filename: 'dist/boardgame_hub.bundle.js' });
  } catch (err) {
    console.error('Standalone bundle syntax verification FAILED:');
    console.error(err);
    process.exit(1);
  }

  // Safely escape closing script tags inside JS strings/comments
  const safeJsForHtml = combinedJs.replace(/<\/script/gi, '<\\/script');

  // Remove manifest, local stylesheets, and module script tags from index.html
  let outHtml = htmlRaw
    .replace(/^[ \t]*<link\s+rel=["']manifest["'][^>]*>[ \t]*\r?\n?/gim, '')
    .replace(/^[ \t]*<link\s+rel=["']stylesheet["'][^>]*href=["']\.?\/styles\/[^"']+["'][^>]*>[ \t]*\r?\n?/gim, '')
    .replace(/^[ \t]*<script\s+type=["']module["'][^>]*src=["']\.?\/src\/main\.js["'][^>]*><\/script>[ \t]*\r?\n?/gim, '');

  // Inline combined CSS before </head>
  if (!/<\/head>/i.test(outHtml)) {
    throw new Error('Could not find </head> in index.html');
  }
  outHtml = outHtml.replace(/<\/head>/i, () => `  <style>\n${combinedCss}\n  </style>\n</head>`);

  // Inline combined JS before </body>
  if (!/<\/body>/i.test(outHtml)) {
    throw new Error('Could not find </body> in index.html');
  }
  outHtml = outHtml.replace(/<\/body>/i, () => `  <script>\n${safeJsForHtml}  </script>\n</body>`);

  const distDir = path.join(ROOT, 'dist');
  await fs.mkdir(distDir, { recursive: true });
  const outPath = path.join(distDir, 'boardgame_hub.html');
  await fs.writeFile(outPath, outHtml, 'utf8');

  const sizeKb = (Buffer.byteLength(outHtml, 'utf8') / 1024).toFixed(1);
  const cssKb = (Buffer.byteLength(combinedCss, 'utf8') / 1024).toFixed(1);
  const jsKb = (Buffer.byteLength(combinedJs, 'utf8') / 1024).toFixed(1);

  console.log(`Built standalone bundle: ${outPath}`);
  console.log(`  CSS modules: ${CSS_FILES.length} (${cssKb} KB)`);
  console.log(`  JS modules:  ${JS_FILES.length} (${jsKb} KB)`);
  console.log(`  Total HTML:  ${sizeKb} KB`);
  console.log('  Syntax check: OK');
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
