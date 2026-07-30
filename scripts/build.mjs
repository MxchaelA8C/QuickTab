// Builds the unpacked extension into build/.
//
// Replaces the original Grunt + webpack 1 pipeline, which no longer installs on
// current Node (and depended on Ruby Sass). There is no bundler here: the
// sources are native ES modules, which Chrome loads directly in both the
// service worker and the extension pages. The only compile steps left are Sass
// and the Handlebars precompiler -- templates must be precompiled because
// runtime compilation needs new Function(), which the MV3 CSP blocks.
//
//   node scripts/build.mjs [--watch] [--zip]

import { execFile } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import * as sass from 'sass';
import Handlebars from 'handlebars';

const run  = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app  = path.join(root, 'app');
const out  = path.join(root, 'build');

const args  = process.argv.slice(2);
const watchMode = args.includes('--watch');
const zipMode   = args.includes('--zip');

// Copied verbatim into build/.
const STATIC_PATHS = [
  '_locales',
  'images/icons',
  'images/pages',
  'javascripts',
  'manifest.json',
  'popup.html',
  'welcome.html'
];

async function copyStatic() {
  for (const entry of STATIC_PATHS) {
    const from = path.join(app, entry);

    if (!existsSync(from)) { continue; }

    await cp(from, path.join(out, entry), { recursive: true });
  }
}

async function buildStyles() {
  for (const name of ['popup', 'welcome']) {
    const from = path.join(app, 'stylesheets', `${name}.scss`);

    if (!existsSync(from)) { continue; }

    const result = sass.compile(from, { style: 'expanded' });

    await mkdir(path.join(out, 'stylesheets'), { recursive: true });
    await writeFile(path.join(out, 'stylesheets', `${name}.css`), result.css);
  }
}

// Emits a plain script that populates Handlebars.templates, matching what the
// old grunt-contrib-handlebars step produced.
async function buildTemplates() {
  const names = ['popup', 'welcome'];
  const parts = [
    '(function() {',
    '  var H = Handlebars;',
    '  H.templates = H.templates || {};'
  ];

  for (const name of names) {
    const source = await readFile(
      path.join(app, 'templates', `${name}.handlebars`), 'utf8'
    );

    const spec = Handlebars.precompile(source, {
      knownHelpers: { t: true, enabledSetting: true }
    });

    parts.push(`  H.templates[${JSON.stringify(name)}] = H.template(${spec});`);
  }

  parts.push('})();', '');

  await mkdir(path.join(out, 'javascripts'), { recursive: true });
  await writeFile(
    path.join(out, 'javascripts', 'compiled.templates.js'), parts.join('\n')
  );
}

// The vendored Handlebars was 2.0.0, which cannot execute templates compiled by
// the current precompiler, so the runtime is taken from node_modules to keep
// the two versions in lockstep. jQuery is no longer used at all.
async function copyVendor() {
  const runtime = path.join(
    root, 'node_modules', 'handlebars', 'dist', 'handlebars.runtime.min.js'
  );

  if (!existsSync(runtime)) {
    throw new Error('handlebars runtime not found -- run npm install first');
  }

  await mkdir(path.join(out, 'vendor', 'javascripts'), { recursive: true });
  await cp(runtime, path.join(out, 'vendor', 'javascripts', 'handlebars.runtime.js'));
}

async function build() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  await copyStatic();
  await buildStyles();
  await buildTemplates();
  await copyVendor();

  console.log('built -> build/');
}

async function zip() {
  const manifest = JSON.parse(
    await readFile(path.join(app, 'manifest.json'), 'utf8')
  );
  const archive = path.join(root, 'releases', `QuickTab-v${manifest.version}.zip`);

  await mkdir(path.join(root, 'releases'), { recursive: true });
  await rm(archive, { force: true });
  await run('zip', ['-r', '-q', archive, '.'], { cwd: out });

  console.log(`packaged -> ${path.relative(root, archive)}`);
}

await build();

if (zipMode) {
  await zip();
}

if (watchMode) {
  let pending = null;

  watch(app, { recursive: true }, () => {
    clearTimeout(pending);
    pending = setTimeout(() => {
      build().catch((error) => console.error(error.message));
    }, 100);
  });

  console.log('watching app/ -- ctrl-c to stop');
}
