class BasePage {
    id(value) { return $(`//*[@resource-id=${JSON.stringify(value)}]`); }
    texto(value) { return $(`android=new UiSelector().text(${JSON.stringify(value)})`); }
    get encabezado() { return this.id('encabezado-seccion'); }

    async pantalla(titulo) {
        await this.encabezado.waitForDisplayed({ timeout: 20000 });
        await expect(this.encabezado).toHaveText(titulo);
    }
    async ocultarTeclado() {
        if (await browser.isKeyboardShown()) await browser.hideKeyboard();
    }
    async escribir(elemento, valor) {
        await elemento.waitForDisplayed({ timeout: 15000 });
        await elemento.clearValue();
        await elemento.setValue(String(valor));
        await this.ocultarTeclado();
    }
    async pulsar(elemento) {
        await elemento.waitForDisplayed({ timeout: 15000 });
        await elemento.waitForEnabled({ timeout: 15000 });
        await elemento.click();
    }
    async desplazarHasta(selector, direccion = 'down') {
        const ventana = await browser.getWindowSize();
        for (let intento = 0; intento < 8; intento++) {
            const elemento = await $(selector);
            if (await elemento.isDisplayed()) {
                const posicion = await elemento.getLocation();
                const tamano = await elemento.getSize();
                if (posicion.y > 80 && posicion.y + tamano.height < ventana.height - 150) return elemento;
            }
            await browser.execute('mobile: scrollGesture', {
                left: Math.round(ventana.width * 0.1), top: Math.round(ventana.height * 0.18),
                width: Math.round(ventana.width * 0.8), height: Math.round(ventana.height * 0.62),
                direction: direccion, percent: 0.65,
            });
        }
        throw new Error(`No se encontro el elemento visible: ${selector}`);
    }
}
module.exports = BasePage;
