const fs = require('node:fs');
const path = require('node:path');
const { root } = require('./config/env');
const resultados = path.resolve(root, process.env.ALLURE_RESULTS_DIR || 'allure-results');

exports.shared = {
    runner: 'local',
    specs: [[
        path.join(root, 'features/inciso1_login.feature'),
        path.join(root, 'features/inciso2_compra_cliente.feature'),
        path.join(root, 'features/inciso3_registro_compra.feature'),
    ]],
    maxInstances: 1,
    logLevel: 'warn',
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 0,
    framework: 'cucumber',
    reporters: ['spec', ['allure', {
        outputDir: resultados,
        disableWebdriverStepsReporting: true,
        // Adjuntos explicitos con nombre y validacion de imagen, sin duplicados automaticos.
        disableWebdriverScreenshotsReporting: true,
        useCucumberStepReporter: true,
    }]],
    cucumberOpts: {
        require: [path.join(root, 'features/step_definitions/tiendaSteps.js')],
        tags: process.env.MOBILE_TAGS || '@inciso1 or @inciso2 or @inciso3',
        timeout: 120000,
        strict: true,
        ignoreUndefinedDefinitions: false,
    },
    onPrepare() {
        fs.mkdirSync(resultados, { recursive: true });
        fs.writeFileSync(path.join(resultados, 'environment.properties'), [
            'Aplicacion=Tienda QA',
            `Paquete=test.tiendaqa.mobile`,
            `Entorno=${process.env.QA_REMOTE === 'true' ? 'BrowserStack' : 'Emulador local'}`,
            `Incisos=${process.env.MOBILE_TAGS || 'Todos'}`,
        ].join('\n'));
    },
    async before() {
        await browser.updateSettings({ waitForIdleTimeout: 0 });
        await browser.activateApp('test.tiendaqa.mobile');
    },
    async afterScenario(world, result) {
        if (result.passed) return;
        const carpeta = path.join(root, 'reports/diagnostico');
        fs.mkdirSync(carpeta, { recursive: true });
        const nombre = `${Date.now()}-${world.pickle.name.replace(/[^a-z0-9]/gi, '_').slice(0, 70)}`;
        try {
            await browser.saveScreenshot(path.join(carpeta, `${nombre}.png`));
            fs.writeFileSync(path.join(carpeta, `${nombre}.xml`), await browser.getPageSource());
        } catch (error) {
            console.warn(`No se pudo completar el diagnostico: ${error.message}`);
        }
    },
};
