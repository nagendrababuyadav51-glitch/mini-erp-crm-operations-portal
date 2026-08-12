import app from './app';
import { config } from './config';
import { prisma } from './config/database';

const PORT = config.port;

const startServer = async () => {
  try {
    // Verify DB Connection
    await prisma.$connect();
    console.log('✅ Connected to PostgreSQL Database via Prisma');

    app.listen(PORT, () => {
      console.log(`🚀 Mini ERP + CRM Server running on port ${PORT} [${config.nodeEnv}]`);
      console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
