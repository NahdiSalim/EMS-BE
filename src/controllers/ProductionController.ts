import { Request, Response } from 'express';
import { CreateProductionData, UpdateProductionData, ProductionFilters } from '../models/Production';
import productionService from '../services/ProductionService';

/**
 * Production Controller
 */
class ProductionController {
  async getAllProductions(req: Request, res: Response): Promise<void> {
    try {
      console.log('=== ProductionController.getAllProductions() called ===');
      console.log('Request URL:', req.url);
      console.log('Request method:', req.method);
      
      const productions = await productionService.getAllProductions();
      console.log('Controller received productions:', productions.length);
      
      res.status(200).json({
        success: true,
        data: productions,
      });
    } catch (error) {
      console.error('=== ERROR in ProductionController.getAllProductions ===');
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      res.status(500).json({
        success: false,
        message: 'Failed to fetch productions',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getProductionsWithFilters(req: Request, res: Response): Promise<void> {
    try {
      const filters: ProductionFilters = {
        userId: req.query.userId as string,
        line: req.query.line as any,
        cardCode: req.query.cardCode as string,
        role: req.query.role as any,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof ProductionFilters] === undefined) {
          delete filters[key as keyof ProductionFilters];
        }
      });

      const productions = await productionService.getProductionsWithFilters(filters);
      
      res.status(200).json({
        success: true,
        data: productions,
      });
    } catch (error) {
      console.error('Error in getProductionsWithFilters:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch productions with filters',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getProductionById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Production ID is required',
        });
        return;
      }

      const production = await productionService.getProductionById(id);
      
      if (!production) {
        res.status(404).json({
          success: false,
          message: 'Production not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: production,
      });
    } catch (error) {
      console.error('Error in getProductionById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch production',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getProductionByCardCode(req: Request, res: Response): Promise<void> {
    try {
      const { cardCode } = req.params;
      
      if (!cardCode) {
        res.status(400).json({
          success: false,
          message: 'Card code is required',
        });
        return;
      }

      const productions = await productionService.getProductionByCardCode(cardCode);
      
      res.status(200).json({
        success: true,
        data: productions,
        message: `Found ${productions.length} productions for card code: ${cardCode}`,
      });
    } catch (error) {
      console.error('Error in getProductionByCardCode:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch productions by card code',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }


  async createProduction(req: Request, res: Response): Promise<void> {
    try {
      const productionData: CreateProductionData = req.body;

      // Validate required fields
      if (!productionData.date || !productionData.userId || !productionData.line || 
          !productionData.clientId || !productionData.cardId || !productionData.referenceDuLot ||
          productionData.cardsProduced === undefined) {
        res.status(400).json({
          success: false,
          message: 'Date, user ID, line, client ID, card ID, reference du lot, and cards produced are required fields',
        });
        return;
      }

      // Validate line
      const validLines = ['line1', 'line2', 'line3', 'line4', 'line5'];
      if (!validLines.includes(productionData.line)) {
        res.status(400).json({
          success: false,
          message: 'Invalid line. Must be one of: line1, line2, line3, line4, line5',
        });
        return;
      }

      // Validate cards produced
      if (productionData.cardsProduced < 0) {
        res.status(400).json({
          success: false,
          message: 'Cards produced must be a positive number',
        });
        return;
      }

      const newProduction = await productionService.createProduction(productionData);
      
      res.status(201).json({
        success: true,
        data: newProduction,
        message: 'Production created successfully',
      });
    } catch (error) {
      console.error('Error in createProduction:', error);
      
      if (error instanceof Error && (error.message === 'User not found' || error.message === 'Client not found' || error.message === 'Card not found')) {
        res.status(404).json({
          success: false,
          message: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create production',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateProduction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const productionData: UpdateProductionData = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Production ID is required',
        });
        return;
      }

      // Validate line if provided
      if (productionData.line) {
        const validLines = ['line1', 'line2', 'line3', 'line4', 'line5'];
        if (!validLines.includes(productionData.line)) {
          res.status(400).json({
            success: false,
            message: 'Invalid line. Must be one of: line1, line2, line3, line4, line5',
          });
          return;
        }
      }

      // Validate cards produced if provided
      if (productionData.cardsProduced !== undefined && productionData.cardsProduced < 0) {
        res.status(400).json({
          success: false,
          message: 'Cards produced must be a positive number',
        });
        return;
      }

      const updatedProduction = await productionService.updateProduction(id, productionData);
      
      res.status(200).json({
        success: true,
        data: updatedProduction,
        message: 'Production updated successfully',
      });
    } catch (error) {
      console.error('Error in updateProduction:', error);
      
      if (error instanceof Error && (error.message === 'Production not found' || error.message === 'User not found' || error.message === 'Client not found' || error.message === 'Card not found')) {
        res.status(404).json({
          success: false,
          message: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update production',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteProduction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Production ID is required',
        });
        return;
      }

      await productionService.deleteProduction(id);
      
      res.status(200).json({
        success: true,
        message: 'Production deleted successfully',
      });
    } catch (error) {
      console.error('Error in deleteProduction:', error);
      
      if (error instanceof Error && error.message === 'Production not found') {
        res.status(404).json({
          success: false,
          message: 'Production not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete production',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async exportToPDF(req: Request, res: Response): Promise<void> {
    try {
      const filters: ProductionFilters = {
        userId: req.query.userId as string,
        line: req.query.line as any,
        cardCode: req.query.cardCode as string,
        role: req.query.role as any,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof ProductionFilters] === undefined) {
          delete filters[key as keyof ProductionFilters];
        }
      });

      const productions = await productionService.getProductionsWithFilters(filters);
      
      // For now, return JSON data. In a real implementation, you would generate a PDF
      res.status(200).json({
        success: true,
        data: productions,
        message: 'PDF export data ready',
      });
    } catch (error) {
      console.error('Error in exportToPDF:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to export productions to PDF',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

// Create and export the instance
const productionController = new ProductionController();
export default productionController;