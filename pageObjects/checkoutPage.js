const assert = require('node:assert/strict');
const BasePage = require('./basePage');
const { desdeISO, mostrar } = require('../utils/fechas');
const { capturar } = require('../utils/evidencias');
class CheckoutPage extends BasePage {
    get destinatario() { return $('(//android.widget.EditText)[1]'); }
    get direccion() { return $('~Domicilio para el envío'); }
    get zona() { return this.id('envio-barrio'); }
    get elegirFecha() { return $('~Elegir fecha de entrega'); }
    get confirmar() { return this.id('realizar-compra'); }
    async completarEntrega(datos) {
        await this.pantalla('Finalizar compra');
        await this.escribir(this.destinatario, datos.destinatario);
        await this.escribir(this.direccion, datos.direccion);
        await this.escribir(this.id('envio-indicaciones'), datos.notas);
        await this.pulsar(this.zona);
        await this.pulsar($(`~${datos.zona}`));
    }
    async seleccionarFecha(iso) {
        const fecha = desdeISO(iso);
        const fechaVisible = mostrar(iso);
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const titulo = `${meses[fecha.getMonth()]} ${fecha.getFullYear()}`;
        await this.pulsar(this.elegirFecha);
        await this.id('titulo-mes').waitForDisplayed({ timeout: 10000 });
        for (let intento = 0; (await this.id('titulo-mes').getText()) !== titulo; intento++) {
            assert.ok(intento < 12, `No se pudo llegar al mes ${titulo}`);
            const actual = await this.id('titulo-mes').getText();
            const [mes, anio] = actual.split(' ');
            const actualNumero = Number(anio) * 12 + meses.indexOf(mes);
            const destinoNumero = fecha.getFullYear() * 12 + fecha.getMonth();
            await this.pulsar(actualNumero < destinoNumero ? this.id('calendario-adelante') : this.id('mes-anterior'));
        }
        const dia = $(`~Fecha ${fechaVisible}: disponible`);
        if (!await dia.isExisting()) throw new Error(`El calendario no permite entregar el ${fechaVisible}. Revisa los dias parametrizados.`);
        await capturar(`Calendario: fecha exacta ${fechaVisible}`);
        await this.pulsar(dia);
        const listo = $('~Listo');
        if (await listo.isDisplayed()) await this.pulsar(listo);
        await expect(this.texto(fechaVisible)).toBeDisplayed();
    }
    async seleccionarDiaActivo(numero) {
        assert.ok(Number.isInteger(numero) && numero >= 1 && numero <= 30, 'Los dias activos deben estar entre 1 y 30');
        await this.pulsar(this.elegirFecha);
        await this.id('titulo-mes').waitForDisplayed({ timeout: 10000 });
        const disponibles = [];
        const vistos = new Set();
        for (let mes = 0; mes < 12; mes++) {
            const dias = await $$('//android.widget.Button[contains(@content-desc, "Fecha ") and @enabled="true"]');
            for (const dia of dias) {
                const etiqueta = await dia.getAttribute('content-desc');
                const match = etiqueta.match(/^Fecha (\d{2})\/(\d{2})\/(\d{4}): disponible$/);
                if (!match || vistos.has(etiqueta)) continue;
                vistos.add(etiqueta);
                const fechaISO = `${match[3]}-${match[2]}-${match[1]}`;
                disponibles.push(fechaISO);
                if (disponibles.length === numero) {
                    await capturar(`Calendario: dia activo ${numero}, fecha ${mostrar(fechaISO)}`);
                    await this.pulsar(dia);
                    const listo = $('~Listo');
                    if (await listo.isDisplayed()) await this.pulsar(listo);
                    await expect(this.texto(mostrar(fechaISO))).toBeDisplayed();
                    return { fecha: fechaISO, fechasActivasContadas: disponibles };
                }
            }
            await this.pulsar(this.id('calendario-adelante'));
        }
        throw new Error(`No hay ${numero} fechas activas disponibles en el calendario`);
    }
    async seleccionarFranja(franja) {
        const opciones = { 'Mañana': '~Entrega por la mañana', 'Tarde': '~Tarde (14:00 - 19:00)' };
        assert.ok(opciones[franja], 'Franja permitida: Mañana o Tarde');
        await this.pulsar($(opciones[franja]));
    }
    async confirmarPedido() {
        await this.desplazarHasta('//*[@resource-id="realizar-compra"]');
        const total = await this.id('total-a-pagar').getText();
        await expect(this.confirmar).toBeEnabled();
        await capturar('Checkout: datos, fecha y total antes de confirmar el pedido');
        await this.pulsar(this.confirmar);
        await this.pantalla('Mis pedidos');
        return total;
    }
}
module.exports = new CheckoutPage();
