import 'dotenv/config';
import app from './app.js';
import { pool } from './config/db.js';
import { bootstrapDatabase, ensureDefaultAdmin } from './utils/helpers.js';

const start = async () => {
  try {
    await bootstrapDatabase();
    await ensureDefaultAdmin();

    const port = Number(process.env.PORT || 5000);
    app.listen(port, () => {
      console.log(`Eglise ETDV API en écoute sur le port ${port}`);
    });
  } catch (error) {
    console.error('Erreur de démarrage :', error);
    await pool.end();
    process.exit(1);
  }
};

start();
