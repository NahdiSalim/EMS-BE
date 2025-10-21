import { Router } from 'express';
import productionController from '../controllers/ProductionController';


const router = Router();


// GET /api/productions/test - Test endpoint (must come before /:id route)
router.get('/test', async (req, res) => {
  try {
    console.log('=== Production test endpoint called ===');
    res.json({
      success: true,
      message: 'Production routes are working',
      timestamp: new Date().toISOString(),
      route: '/api/productions/test'
    });
  } catch (error) {
    console.error('Error in test endpoint:', error);
    res.status(500).json({
      success: false,
      message: 'Error in test endpoint',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions/health - Health check endpoint
router.get('/health', async (req, res) => {
  try {
    console.log('=== Production health check called ===');
    res.json({
      success: true,
      message: 'Production service is healthy',
      timestamp: new Date().toISOString(),
      status: 'healthy'
    });
  } catch (error) {
    console.error('Error in health check:', error);
    res.status(500).json({
      success: false,
      message: 'Production service is unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions - Get all productions
router.get('/', async (req, res) => {
  try {
    await productionController.getAllProductions(req, res);
  } catch (error) {
    console.error('Error in getAllProductions route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions/filter - Get productions with filters
router.get('/filter', async (req, res) => {
  try {
    await productionController.getProductionsWithFilters(req, res);
  } catch (error) {
    console.error('Error in getProductionsWithFilters route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions/export/pdf - Export productions to PDF
router.get('/export/pdf', async (req, res) => {
  try {
    await productionController.exportToPDF(req, res);
  } catch (error) {
    console.error('Error in exportToPDF route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions/card/:cardCode - Get productions by card code
router.get('/card/:cardCode', async (req, res) => {
  try {
    await productionController.getProductionByCardCode(req, res);
  } catch (error) {
    console.error('Error in getProductionByCardCode route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/productions/:id - Get production by ID
router.get('/:id', async (req, res) => {
  try {
    await productionController.getProductionById(req, res);
  } catch (error) {
    console.error('Error in getProductionById route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// POST /api/productions - Create new production
router.post('/', async (req, res) => {
  try {
    await productionController.createProduction(req, res);
  } catch (error) {
    console.error('Error in createProduction route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// PUT /api/productions/:id - Update production
router.put('/:id', async (req, res) => {
  try {
    await productionController.updateProduction(req, res);
  } catch (error) {
    console.error('Error in updateProduction route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// DELETE /api/productions/:id - Delete production
router.delete('/:id', async (req, res) => {
  try {
    await productionController.deleteProduction(req, res);
  } catch (error) {
    console.error('Error in deleteProduction route:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
