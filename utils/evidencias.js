const crypto = require('node:crypto');
const allure = require('@wdio/allure-reporter').default;
let pantallasPorImagen = new Map();

function reiniciarEvidencias() { pantallasPorImagen = new Map(); }

async function capturar(nombre) {
    const encabezado = $('//*[@resource-id="encabezado-seccion"]');
    const pantalla = await encabezado.isExisting() ? await encabezado.getText() : 'Sin encabezado';
    const imagen = Buffer.from(await browser.takeScreenshot(), 'base64');
    const hash = crypto.createHash('sha256').update(imagen).digest('hex');
    allure.addAttachment(nombre, imagen, 'image/png');
    const pantallaAnterior = pantallasPorImagen.get(hash);
    if (pantallaAnterior && pantallaAnterior !== pantalla) {
        throw new Error(`Captura congelada: el dispositivo devuelve exactamente la misma imagen para "${pantallaAnterior}" y "${pantalla}". Reinicia el emulador antes de continuar.`);
    }
    pantallasPorImagen.set(hash, pantalla);
}

module.exports = { capturar, reiniciarEvidencias };
