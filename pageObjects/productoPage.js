const assert = require('node:assert/strict');
const BasePage = require('./basePage');
class ProductoPage extends BasePage {
    get cantidad() { return this.id('producto-unidades'); }
    get sumar() { return this.id('ficha-sumar'); }
    get restar() { return this.id('quitar-unidad'); }
    get agregar() { return $('~Agregar al carrito'); }
    get irCarrito() { return this.id('abrir-carrito-desde-ficha'); }
    async agregarCantidad(cantidad) {
        assert.ok(Number.isInteger(cantidad) && cantidad >= 1 && cantidad <= 5, 'Cantidad permitida: 1 a 5');
        await expect(this.id('disponibles-articulo')).not.toHaveText('0 disponibles');
        for (let i = Number(await this.cantidad.getText()); i < cantidad; i++) {
            await this.pulsar(this.sumar);
            await expect(this.cantidad).toHaveText(String(i + 1));
        }
        for (let i = Number(await this.cantidad.getText()); i > cantidad; i--) {
            await this.pulsar(this.restar);
            await expect(this.cantidad).toHaveText(String(i - 1));
        }
        await this.pulsar(this.agregar);
        await expect(this.id('unidades-agregadas')).toHaveText(new RegExp(`^${cantidad} unidad`));
    }
    async abrirCarrito() {
        await this.pulsar(this.irCarrito);
        await this.pantalla('Mi carrito');
    }
}
module.exports = new ProductoPage();
