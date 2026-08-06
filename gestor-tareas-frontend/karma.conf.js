// Karma configuration file
// https://karma-runner.github.io/1.0/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],
    client: {
      jasmine: {
        // Opciones de Jasmine (https://jasmine.github.io/api/edge/Configuration.html)
      },
      clearContext: false, // Mantiene el HTML reporter en el navegador
    },
    jasmineHtmlReporter: {
      suppressAll: true, // Elimina la sección "Incomplete" del reporter
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/gestor-tareas-frontend'),
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'text-summary' }],
    },
    reporters: ['progress', 'kjhtml'],
    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadless: {
        base: 'Chrome',
        flags: ['--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9222'],
      },
    },
    restartOnFileChange: true,
    singleRun: false,
  });
};
