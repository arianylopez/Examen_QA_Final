const BasePage = require('./basePage');
const { capturar } = require('../utils/evidencias');
class LoginPage extends BasePage {
    get usuario() { return $('~Escriba su alias o su correo'); }
    get clave() { return $('(//android.widget.EditText)[2]'); }
    get entrar() { return this.id('accion-entrar'); }
    get crearCuenta() { return $('~Crear una cuenta'); }
    async ingresar(usuario, clave) {
        await this.pantalla('Tienda QA');
        await this.escribir(this.usuario, usuario);
        await this.escribir(this.clave, clave);
        await capturar('Login: usuario y contrasena completados antes de ingresar');
        await this.pulsar(this.entrar);
        await this.pantalla('Catálogo');
    }
}
module.exports = new LoginPage();
