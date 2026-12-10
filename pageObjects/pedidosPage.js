const assert = require('node:assert/strict');
const BasePage = require('./basePage');
const { mostrar } = require('../utils/fechas');
class PedidosPage extends BasePage {
    async verificarConfirmacion(fecha, franja, total, cantidad) {
        await this.pantalla('Mis pedidos');
        await expect(this.id('pedidos-mostrados')).toHaveText('1 pedido(s)');
        const tarjeta = $('android=new UiSelector().descriptionStartsWith("Registro de pedido PD")');
        await tarjeta.waitForDisplayed({ timeout: 15000 });
        const descripcion = await tarjeta.getAttribute('content-desc');
        const codigo = descripcion.match(/PD\d+/)?.[0];
        assert.ok(codigo, 'La app no genero un identificador de pedido');
        await expect(this.id(`order_state_${codigo}`)).toHaveText('Pendiente');
        await expect(this.id(`entrega-${codigo}`)).toHaveText(`${mostrar(fecha)} · ${franja}`);
        await expect(this.id(`total-${codigo}`)).toHaveText(total);
        await expect($(`android=new UiSelector().textContains(${JSON.stringify(`· ${cantidad} u. ·`)})`)).toBeDisplayed();
        return codigo;
    }
}
module.exports = new PedidosPage();
