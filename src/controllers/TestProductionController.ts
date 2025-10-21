import { Request, Response } from 'express';
import TestProductionService from '../services/TestProductionService';

export class TestProductionController {
  async getAllTestProductions(req: Request, res: Response): Promise<void> {
    try {
      console.log('GET /api/test-productions - Getting all test productions');
      
      const testProductions = await TestProductionService.getAllTestProductions();
      
      res.status(200).json({
        success: true,
        data: testProductions,
        message: `Found ${testProductions.length} test production(s)`
      });
    } catch (error) {
      console.error('Error in getAllTestProductions:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving test productions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getTestProductionById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      console.log(`GET /api/test-productions/${id} - Getting test production by ID`);

      const testProduction = await TestProductionService.getTestProductionById(id);

      if (!testProduction) {
        res.status(404).json({
          success: false,
          message: 'Test production not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: testProduction
      });
    } catch (error) {
      console.error('Error in getTestProductionById:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving test production',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async createTestProduction(req: Request, res: Response): Promise<void> {
    try {
      console.log('POST /api/test-productions - Creating new test production');
      console.log('Request body:', req.body);

      const testProduction = await TestProductionService.createTestProduction(req.body);

      res.status(201).json({
        success: true,
        data: testProduction,
        message: 'Test production created successfully'
      });
    } catch (error) {
      console.error('Error in createTestProduction:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating test production',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async updateTestProduction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      console.log(`PUT /api/test-productions/${id} - Updating test production`);
      console.log('Request body:', req.body);

      const testProduction = await TestProductionService.updateTestProduction(id, req.body);

      res.status(200).json({
        success: true,
        data: testProduction,
        message: 'Test production updated successfully'
      });
    } catch (error) {
      console.error('Error in updateTestProduction:', error);
      const status = error instanceof Error && error.message === 'Test production not found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: error instanceof Error ? error.message : 'Error updating test production',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async deleteTestProduction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      console.log(`DELETE /api/test-productions/${id} - Deleting test production`);

      await TestProductionService.deleteTestProduction(id);

      res.status(200).json({
        success: true,
        message: 'Test production deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteTestProduction:', error);
      const status = error instanceof Error && error.message === 'Test production not found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: error instanceof Error ? error.message : 'Error deleting test production',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default new TestProductionController();

