import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './utils/seed.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const { mode } = await connectDB();
    console.log(`Connected to MongoDB (mode: ${mode})`);

    if (mode === 'memory') {
      const result = await seedDatabase();
      if (result.seeded) console.log('Seeded 6 sample expenses.');
    }

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`SpendWise API running on http://localhost:${PORT}`);
    });

    process.on('SIGINT', () => {
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
