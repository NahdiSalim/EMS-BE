import express from 'express';
import TestProductionController from '../controllers/TestProductionController';

const router = express.Router();

// GET all test productions
router.get('/', TestProductionController.getAllTestProductions.bind(TestProductionController));

// GET test production by ID
router.get('/:id', TestProductionController.getTestProductionById.bind(TestProductionController));

// POST create new test production
router.post('/', TestProductionController.createTestProduction.bind(TestProductionController));

// PUT update test production
router.put('/:id', TestProductionController.updateTestProduction.bind(TestProductionController));

// DELETE test production
router.delete('/:id', TestProductionController.deleteTestProduction.bind(TestProductionController));

export default router;

