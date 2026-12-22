import { app } from './app.js';
import { env } from './config/env.js';

// Solo para desarrollo local; en Vercel la entrada es api/index.ts.
app.listen(env.PORT, () => {
  console.log(`API escuchando en http://localhost:${env.PORT}/api`);
});
