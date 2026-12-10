const BasePage = require('./basePage');
class CatalogoPage extends BasePage {
    get buscador() { return this.id('buscar-producto'); }
    async verificarAcceso() {
        await this.pantalla('Catálogo');
        await expect(this.buscador).toBeDisplayed();
        await expect(this.id('menu-catalogo')).toBeDisplayed();
    }
    async abrirProducto(codigo) {
        await this.verificarAcceso();
        await this.escribir(this.buscador, codigo);
        await expect(this.id('cantidad-productos')).toHaveText('1 producto(s)');
        const producto = $(`android=new UiSelector().className("android.widget.Button").descriptionStartsWith(${JSON.stringify(codigo + ',')})`);
        await this.pulsar(producto);
        await this.pantalla('Ficha de producto');
        await expect(this.id('producto-referencia')).toHaveText(codigo);
        await expect(this.id('nombre-articulo')).toBeDisplayed();
        await expect(this.id('detalle-precio')).toBeDisplayed();
    }
}
module.exports = new CatalogoPage();
