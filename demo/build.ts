// Składa statyczną stronę z dokumentacją (katalog site/) publikowaną na GitHub Pages.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import swaggerSpec from '../src/config/swagger';

const out = join(__dirname, '..', 'site');
const swaggerUi = dirname(require.resolve('swagger-ui-dist/package.json'));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
writeFileSync(join(out, 'openapi.json'), JSON.stringify(swaggerSpec, null, 2));
for (const file of ['index.html', 'mock-api.js']) copyFileSync(join(__dirname, file), join(out, file));
for (const file of ['swagger-ui.css', 'swagger-ui-bundle.js', 'favicon-32x32.png']) copyFileSync(join(swaggerUi, file), join(out, file));

console.log(`Gotowe: ${Object.keys(swaggerSpec.paths).length} adresów w site/`);
