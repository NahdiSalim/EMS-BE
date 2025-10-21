import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import UserRoutes from './routes/userRoutes';
import ClientRoutes from './routes/clientRoutes';
import CardRoutes from './routes/cardRoutes';
import ProductionRoutes from './routes/productionRoutes';
import TestProductionRoutes from './routes/testProductionRoutes';

// Create Express app
const app = express();

// Apply middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON bodies
app.use(morgan('dev')); // HTTP request logger

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Apply routes
app.use("/api/users", UserRoutes);
app.use("/api/clients", ClientRoutes);
app.use("/api/cards", CardRoutes);
app.use("/api/productions", ProductionRoutes);
app.use("/api/test-productions", TestProductionRoutes);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'production' ? undefined : err.message
  });
});

// Not found middleware
app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`
  });
});

export default app;
