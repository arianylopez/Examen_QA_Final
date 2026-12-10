const { Given, When, Then, Before, AfterStep } = require('@wdio/cucumber-framework');
const allure = require('@wdio/allure-reporter').default;
const assert = require('node:assert/strict');
const LoginPage = require('../../pageObjects/loginPage');
const RegistroPage = require('../../pageObjects/registroPage');
const CatalogoPage = require('../../pageObjects/catalogoPage');
const ProductoPage = require('../../pageObjects/productoPage');
const CarritoPage = require('../../pageObjects/carritoPage');
const CheckoutPage = require('../../pageObjects/checkoutPage');
const PedidosPage = require('../../pageObjects/pedidosPage');
const datos = require('../../config/datos');
const { capturar, reiniciarEvidencias } = require('../../utils/evidencias');

Before(function () { this.compra = {}; reiniciarEvidencias(); });

// Se adjunta una captura por cada paso, tanto aprobado como fallido.
AfterStep(async function ({ pickleStep, result }) {
    try {
        await capturar(`Despues del paso: ${pickleStep.text}`);
    } catch (error) {
        allure.addAttachment('No se pudo capturar la pantalla', error.message, 'text/plain');
        if (result?.status === 'PASSED') throw error;
    }
});

Given('que la tienda está en la pantalla de ingreso con datos iniciales', async function () {
    if (datos.resetDatos) {
        await browser.execute('mobile: deepLink', { url: 'tiendaqa://reset', package: datos.appPackage });
    } else {
        await browser.activateApp(datos.appPackage);
    }
    await LoginPage.pantalla('Tienda QA');
    await expect(LoginPage.entrar).toBeEnabled();
});

When('ingreso con el usuario {string} y la contraseña {string}', async function (usuario, clave) {
    this.compra.usuario = datos.usuario || usuario;
    await LoginPage.ingresar(this.compra.usuario, datos.clave || clave);
});

Then('debo acceder al catálogo de productos', async function () {
    await CatalogoPage.verificarAcceso();
});

When('registro un usuario nuevo con nombre {string}, alias base {string}, correo base {string}, contraseña {string} y tipo {string}',
    async function (nombre, alias, correo, clave, tipo) {
        assert.match(correo, /^[^@]+@[^@]+\.test$/, 'El correo debe ser ficticio y terminar en .test');
        const sufijo = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        const [local, dominio] = correo.split('@');
        this.nuevoUsuario = {
            nombre, alias: `${alias.slice(0, 8)}${sufijo}`, correo: `${local}.${sufijo}@${dominio}`,
            clave, tipo,
        };
        await RegistroPage.registrar(this.nuevoUsuario);
        allure.addAttachment('Usuario ficticio registrado', JSON.stringify({
            nombre, alias: this.nuevoUsuario.alias, correo: this.nuevoUsuario.correo, tipo,
        }, null, 2), 'application/json');
    });

When('ingreso con el usuario recién registrado', async function () {
    assert.ok(this.nuevoUsuario, 'Primero se debe registrar el usuario');
    this.compra.usuario = this.nuevoUsuario.alias;
    await LoginPage.ingresar(this.nuevoUsuario.alias, this.nuevoUsuario.clave);
});

When('consulto la ficha del producto {string}', async function (codigo) {
    this.compra.producto = datos.producto || codigo;
    await CatalogoPage.abrirProducto(this.compra.producto);
    this.compra.nombreProducto = await ProductoPage.id('nombre-articulo').getText();
});

When('agrego {int} unidades del producto al carrito', async function (cantidad) {
    this.compra.cantidad = datos.cantidad ?? cantidad;
    await ProductoPage.agregarCantidad(this.compra.cantidad);
});

When('voy al carrito de compra', async function () { await ProductoPage.abrirCarrito(); });
Then('el carrito debe contener el producto elegido y su cantidad', async function () {
    await CarritoPage.verificar(this.compra.producto, this.compra.cantidad);
});
When('continúo con el pedido', async function () { await CarritoPage.continuarPedido(); });

When('completo los datos ficticios de entrega en la zona {string}', async function (zona) {
    await CheckoutPage.completarEntrega({
        destinatario: this.nuevoUsuario?.nombre || datos.destinatario,
        direccion: datos.direccion, notas: datos.notas, zona: datos.zona || zona,
    });
});

When('selecciono la entrega para dentro de {int} días', async function (dias) {
    this.compra.dias = datos.dias ?? dias;
    this.compra.franja = datos.franja;
    let fechasActivasContadas;
    if (datos.fechaExacta) {
        this.compra.fecha = datos.fechaExacta;
        await CheckoutPage.seleccionarFecha(this.compra.fecha);
    } else {
        const seleccion = await CheckoutPage.seleccionarDiaActivo(this.compra.dias);
        this.compra.fecha = seleccion.fecha;
        fechasActivasContadas = seleccion.fechasActivasContadas;
    }
    allure.addAttachment('Fecha de entrega parametrizada', JSON.stringify({
        diasActivos: this.compra.dias, fechasActivasContadas, fechaElegida: this.compra.fecha,
        criterio: datos.fechaExacta ? 'Fecha exacta solicitada por configuracion' : 'Solo fechas habilitadas, contando la primera como dia 1 (criterio del docente)',
    }, null, 2), 'application/json');
    await CheckoutPage.seleccionarFranja(this.compra.franja);
});

When('confirmo el pedido', async function () {
    this.compra.total = await CheckoutPage.confirmarPedido();
});

Then('debo ver el pedido pendiente con la fecha, cantidad y total seleccionados', async function () {
    this.compra.pedido = await PedidosPage.verificarConfirmacion(
        this.compra.fecha, this.compra.franja, this.compra.total, this.compra.cantidad);
    allure.addAttachment('Pedido confirmado', JSON.stringify(this.compra, null, 2), 'application/json');
});
