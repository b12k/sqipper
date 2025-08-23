import { Elysia } from 'elysia';

import { config } from './config';
import { createMainHandler } from './handlers';
import { printBanner } from './utils';

new Elysia()
  .get('/prefetch/*', createMainHandler(false))
  .get('/*', createMainHandler())
  .get('/', () => '🍌')
  .listen(config.PORT, () => printBanner(config.IS_PROD, config.PORT));
