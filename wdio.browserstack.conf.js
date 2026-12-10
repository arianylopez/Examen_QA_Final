require('./config/env');
process.env.QA_REMOTE = 'true';
const { shared } = require('./wdio.shared.conf');
const { credentials, appId } = require('./scripts/browserstack.cjs');
const { user, key } = credentials();
exports.config = {
    ...shared,
    protocol: 'https', hostname: 'hub-cloud.browserstack.com', port: 443, path: '/wd/hub',
    user, key,
    services: [['browserstack', { browserstackLocal: false, testObservability: false }]],
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': process.env.BROWSERSTACK_DEVICE || 'Google Pixel 9',
        'appium:platformVersion': process.env.BROWSERSTACK_OS_VERSION || '17.0',
        'appium:app': appId(),
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 180,
        'bstack:options': {
            projectName: 'Examen QA Final - Tienda QA',
            buildName: process.env.BROWSERSTACK_BUILD_NAME || `Examen QA ${new Date().toISOString()}`,
            sessionName: process.env.MOBILE_TAGS || 'Incisos 1, 2 y 3',
            debug: true,
            video: true,
            deviceOrientation: 'portrait',
        },
    }],
};
