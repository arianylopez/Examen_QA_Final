const path = require('node:path');
const fs = require('node:fs');
const { shared } = require('./wdio.shared.conf');
const datos = require('./config/datos');
const apk = path.resolve(__dirname, process.env.APK_PATH || 'app/tienda-qa-4.apk');
const capacidades = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE || 'Android Emulator',
    'appium:udid': process.env.ANDROID_UDID || 'emulator-5554',
    'appium:appPackage': datos.appPackage,
    'appium:appActivity': datos.appActivity,
    'appium:noReset': true,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 180,
};
if (fs.existsSync(apk)) capacidades['appium:app'] = apk;
exports.config = {
    ...shared,
    hostname: '127.0.0.1',
    port: Number(process.env.APPIUM_PORT || 4723),
    path: '/',
    services: process.env.APPIUM_EXTERNAL === 'true' ? [] : [['appium', {
        args: { port: Number(process.env.APPIUM_PORT || 4723), basePath: '/' },
    }]],
    capabilities: [capacidades],
};
