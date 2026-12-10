const fs = require('node:fs');
const path = require('node:path');
const { root } = require('../config/env');

function credentials() {
    const user = process.env.BROWSERSTACK_USER || process.env.BROWSERSTACK_USERNAME;
    const key = process.env.BROWSERSTACK_KEY || process.env.BROWSERSTACK_ACCESS_KEY;
    if (!user || !key) throw new Error('Faltan BROWSERSTACK_USER y BROWSERSTACK_KEY en .env o en las credenciales de Jenkins.');
    return { user, key };
}
function redact(message) {
    let text = String(message);
    for (const name of ['BROWSERSTACK_USER','BROWSERSTACK_USERNAME','BROWSERSTACK_KEY','BROWSERSTACK_ACCESS_KEY']) {
        const secret = process.env[name];
        if (secret) text = text.split(secret).join('[omitido]');
    }
    return text;
}
async function api(route, options = {}) {
    const { user, key } = credentials();
    const r = await fetch(`https://api-cloud.browserstack.com${route}`, {
        ...options, headers: { ...options.headers, Authorization: `Basic ${Buffer.from(`${user}:${key}`).toString('base64')}` },
        signal: AbortSignal.timeout(180000),
    });
    const text = await r.text();
    if (!r.ok) throw new Error(`BrowserStack HTTP ${r.status}: ${redact(text).slice(0, 1200)}`);
    return JSON.parse(text);
}
async function check() {
    const devices = await api('/app-automate/devices.json');
    const device = process.env.BROWSERSTACK_DEVICE || 'Google Pixel 9';
    const version = process.env.BROWSERSTACK_OS_VERSION || '17.0';
    if (!devices.some(d => d.device === device && Number(d.os_version) === Number(version))) {
        throw new Error(`No esta disponible ${device} / Android ${version}`);
    }
    console.log(`Credenciales aceptadas. Dispositivo: ${device}, Android ${version}.`);
}
async function upload() {
    const apk = path.resolve(root, process.env.APK_PATH || 'app/tienda-qa-4.apk');
    if (!fs.existsSync(apk)) throw new Error(`No existe la APK del examen en ${apk}. Colocala ahi o configura APK_PATH.`);
    const form = new FormData();
    form.set('file', new Blob([fs.readFileSync(apk)], { type: 'application/vnd.android.package-archive' }), path.basename(apk));
    form.set('custom_id', 'ExamenTiendaQA');
    const result = await api('/app-automate/upload', { method: 'POST', body: form });
    if (!/^bs:\/\/[a-f0-9]{40}$/i.test(result.app_url || '')) throw new Error('La carga no devolvio un app_url valido');
    const directory = path.join(root, 'reports/browserstack');
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'app.json'), JSON.stringify({ app_url: result.app_url, apk: path.basename(apk) }, null, 2));
    console.log(`Carga aceptada para Tienda QA. BROWSERSTACK_APP=${result.app_url}`);
    console.log('Se guardo la referencia; no es necesario copiarla a .env.');
}
function appId() {
    let value = process.env.BROWSERSTACK_APP;
    const reference = path.join(root, 'reports/browserstack/app.json');
    if (!value && fs.existsSync(reference)) value = JSON.parse(fs.readFileSync(reference, 'utf8')).app_url;
    if (!value) throw new Error('Ejecuta npm run upload:browserstack para subir la APK del examen, o define BROWSERSTACK_APP.');
    return value;
}
module.exports = { credentials, appId };
if (require.main === module) {
    const operation = { check, upload }[process.argv[2]];
    if (!operation) { console.error('Usa check o upload'); process.exitCode = 1; }
    else operation().catch(error => { console.error(redact(error.message)); process.exitCode = 1; });
}
