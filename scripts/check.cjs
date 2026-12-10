const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..');
let files = [];
for (const directory of ['config', 'utils', 'pageObjects', 'features/step_definitions', 'scripts']) {
    files.push(...fs.readdirSync(path.join(root, directory)).filter(f => /\.(js|cjs)$/.test(f)).map(f => path.join(directory, f)));
}
files.push('wdio.conf.js', 'wdio.shared.conf.js', 'wdio.browserstack.conf.js');
for (const file of files) execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'inherit' });
console.log(`${files.length} archivos JavaScript: sintaxis correcta.`);
