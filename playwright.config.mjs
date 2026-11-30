import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  fullyParallel: false,
  workers: 1,
  // El reporte HTML guarda el texto escrito en cada campo (por ejemplo,
  // 'Fill "<contraseña>"'), y las trazas y capturas también pueden mostrarlo.
  // En CI no se generan: solo la lista en el registro (los secretos salen
  // como ***) y un JUnit que ci.yml revisa antes de publicarlo.
  // Localmente se conservan; playwright-report/ y test-results/ están en
  // .gitignore y nunca deben subirse ni compartirse.
  reporter: process.env.CI
    ? [['list'], ['junit', { outputFile: 'resultados-ci/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://127.0.0.1:3000',
    browserName: 'chromium',
    viewport: { width: 1280, height: 800 },
    screenshot: process.env.CI ? 'off' : 'only-on-failure',
    trace: process.env.CI ? 'off' : 'retain-on-failure',
    video: 'off',
  },

  webServer: {
    command: 'node --env-file-if-exists=.env server.js',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
