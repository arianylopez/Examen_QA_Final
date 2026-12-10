const BasePage = require('./basePage');
const LoginPage = require('./loginPage');
const { capturar } = require('../utils/evidencias');
class RegistroPage extends BasePage {
    get nombre() { return $('~Nombre del nuevo cliente'); }
    get correo() { return $('~Escriba un correo terminado en punto test'); }
    get alias() { return this.id('alta-nombre-usuario'); }
    get clave() { return $('(//android.widget.EditText)[4]'); }
    get repetirClave() { return $('(//android.widget.EditText)[5]'); }
    get tipo() { return this.id('elegir-tipo-cuenta'); }
    get terminos() { return this.id('check-terminos-uso'); }
    get enviar() { return this.id('registro-enviar'); }
    async registrar(datos) {
        await this.pulsar(LoginPage.crearCuenta);
        await this.pantalla('Registro');
        await this.escribir(this.nombre, datos.nombre);
        await this.escribir(this.correo, datos.correo);
        await this.escribir(this.alias, datos.alias);
        await this.escribir(this.clave, datos.clave);
        await this.escribir(this.repetirClave, datos.clave);
        await this.pulsar(this.tipo);
        await this.pulsar($(`~${datos.tipo}`));
        await this.pulsar(this.terminos);
        await capturar('Registro: formulario completo antes de crear la cuenta');
        await this.pulsar(this.enviar);
        // El alta vuelve al login: el paso siguiente autentica al nuevo usuario.
        await this.pantalla('Tienda QA');
    }
}
module.exports = new RegistroPage();
