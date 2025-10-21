import { Router } from 'express';
import clientController from '../controllers/ClientController';

const router = Router();

// GET /api/clients/test - Test endpoint (must come before /:id route)
router.get('/test', async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Client routes are working',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error in test endpoint',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/clients - Get all clients
router.get('/', clientController.getAllClients);

// GET /api/clients/:id - Get client by ID
router.get('/:id', clientController.getClientById);

// POST /api/clients - Create new client
router.post('/', clientController.createClient);

// PUT /api/clients/:id - Update client
router.put('/:id', clientController.updateClient);

// DELETE /api/clients/:id - Delete client
router.delete('/:id', clientController.deleteClient);

export default router;
