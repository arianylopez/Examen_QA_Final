require('./env');

// Los valores de cada Scenario son la fuente principal de datos.
// Estas variables permiten modificar valores desde PowerShell o Jenkins.
module.exports = {
    appPackage: 'test.tiendaqa.mobile',
    appActivity: 'test.tiendaqa.mobile.MainActivity',
    usuario: process.env.LOGIN_USUARIO,
    clave: process.env.LOGIN_CLAVE,
    producto: process.env.PRODUCTO,
    cantidad: process.env.CANTIDAD ? Number(process.env.CANTIDAD) : undefined,
    dias: process.env.DIAS_ENTREGA ? Number(process.env.DIAS_ENTREGA) : undefined,
    zona: process.env.ZONA,
    direccion: process.env.DIRECCION || 'Calle Ficticia 123, porton azul',
    destinatario: process.env.DESTINATARIO || 'Cliente Prueba QA',
    notas: process.env.NOTAS_ENTREGA || 'Pedido ficticio del examen QA',
    franja: process.env.FRANJA || 'Mañana',
    fechaExacta: process.env.FECHA_ENTREGA || '',
    resetDatos: process.env.RESET_DATOS !== 'false',
};
