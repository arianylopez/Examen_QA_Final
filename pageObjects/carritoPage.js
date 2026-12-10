const BasePage = require('./basePage');
class CarritoPage extends BasePage {
    get continuar() { return this.id('continuar-pedido'); }
    async verificar(codigo, cantidad) {
        await this.pantalla('Mi carrito');
        await expect(this.texto(codigo)).toBeDisplayed();
        await expect(this.id(`unidades.${codigo}`)).toHaveText(String(cantidad));
        await expect(this.id('carrito-total-pagar')).toHaveText(/^Bs\s*\d/);
    }
    async continuarPedido() {
        await this.desplazarHasta('//*[@resource-id="continuar-pedido"]');
        if (!await this.continuar.isEnabled()) {
            const minimo = this.id('falta-para-minimo');
            throw new Error(await minimo.isDisplayed() ? await minimo.getText() : 'Continuar esta deshabilitado: revisa el carrito y las reglas del cliente');
        }
        await this.pulsar(this.continuar);
        await this.pantalla('Finalizar compra');
    }
}
module.exports = new CarritoPage();
