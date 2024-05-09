import './load-env.js';
import { config } from './config.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(config.port, () => {
  console.info(`API (API Gateway local) listening on http://localhost:${config.port}`);
  console.info(`CORS origin: ${config.corsOrigin}`);
});
