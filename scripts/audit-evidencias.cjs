const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..', process.env.ALLURE_RESULTS_DIR || 'allure-results');
const files = fs.readdirSync(root).filter(f => f.endsWith('-result.json'));
if (!files.length) throw new Error('No hay resultados de escenarios para revisar');
function imagenes(nodo) {
    return [
        ...(nodo.attachments || []).filter(a => a.type === 'image/png'),
        ...(nodo.steps || []).flatMap(imagenes),
    ];
}
let errores = 0;
for (const file of files) {
    const resultado = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    const capturas = imagenes(resultado);
    const hashes = new Set(capturas.map(a => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, a.source))).digest('hex')));
    console.log(`${resultado.name}: ${resultado.status}; ${capturas.length} capturas, ${hashes.size} imagenes diferentes.`);
    if (resultado.status !== 'passed' || capturas.length < 2 || hashes.size < 2) errores++;
}
if (errores) { console.error(`${errores} escenario(s) sin evidencias validas. Revisa las imagenes antes de entregar.`); process.exitCode = 1; }
