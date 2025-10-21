import { Router } from 'express';
import cardController from '../controllers/CardController';

const router = Router();

// GET /api/cards/test - Test endpoint (must come before /:id route)
router.get('/test', async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Card routes are working',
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

// GET /api/cards - Get all cards
router.get('/', cardController.getAllCards);

// GET /api/cards/client/:clientId - Get cards by client ID
router.get('/client/:clientId', cardController.getCardsByClientId);

// GET /api/cards/:id - Get card by ID
router.get('/:id', cardController.getCardById);

// POST /api/cards - Create new card
router.post('/', cardController.createCard);

// PUT /api/cards/:id - Update card
router.put('/:id', cardController.updateCard);

// DELETE /api/cards/:id - Delete card
router.delete('/:id', cardController.deleteCard);

export default router;
