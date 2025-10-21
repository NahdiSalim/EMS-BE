import { Request, Response } from 'express';
import cardService from '../services/CardService';
import { CreateCardData, UpdateCardData } from '../models/Card';

export class CardController {
  async getAllCards(req: Request, res: Response): Promise<void> {
    try {
      const cards = await cardService.getAllCards();
      res.status(200).json({
        success: true,
        data: cards,
      });
    } catch (error) {
      console.error('Error in getAllCards:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch cards',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getCardById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Card ID is required',
        });
        return;
      }

      const card = await cardService.getCardById(id);
      
      if (!card) {
        res.status(404).json({
          success: false,
          message: 'Card not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: card,
      });
    } catch (error) {
      console.error('Error in getCardById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch card',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getCardsByClientId(req: Request, res: Response): Promise<void> {
    try {
      const { clientId } = req.params;
      
      if (!clientId) {
        res.status(400).json({
          success: false,
          message: 'Client ID is required',
        });
        return;
      }

      const cards = await cardService.getCardsByClientId(clientId);
      
      res.status(200).json({
        success: true,
        data: cards,
      });
    } catch (error) {
      console.error('Error in getCardsByClientId:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch cards for client',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createCard(req: Request, res: Response): Promise<void> {
    try {
      const cardData: CreateCardData = req.body;

      // Validate required fields
      if (!cardData.clientId || !cardData.uniqueNumber || !cardData.modelName) {
        res.status(400).json({
          success: false,
          message: 'Client ID, unique number, and model name are required fields',
        });
        return;
      }

      // Validate unique number format (alphanumeric)
      if (!/^[a-zA-Z0-9]+$/.test(cardData.uniqueNumber)) {
        res.status(400).json({
          success: false,
          message: 'Unique number must contain only alphanumeric characters',
        });
        return;
      }

      const newCard = await cardService.createCard(cardData);
      
      res.status(201).json({
        success: true,
        data: newCard,
        message: 'Card created successfully',
      });
    } catch (error) {
      console.error('Error in createCard:', error);
      
      if (error instanceof Error && error.message === 'Client not found') {
        res.status(404).json({
          success: false,
          message: 'Client not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create card',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateCard(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const cardData: UpdateCardData = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Card ID is required',
        });
        return;
      }

      // Validate unique number format if provided
      if (cardData.uniqueNumber && !/^[a-zA-Z0-9]+$/.test(cardData.uniqueNumber)) {
        res.status(400).json({
          success: false,
          message: 'Unique number must contain only alphanumeric characters',
        });
        return;
      }

      const updatedCard = await cardService.updateCard(id, cardData);
      
      res.status(200).json({
        success: true,
        data: updatedCard,
        message: 'Card updated successfully',
      });
    } catch (error) {
      console.error('Error in updateCard:', error);
      
      if (error instanceof Error && (error.message === 'Card not found' || error.message === 'Client not found')) {
        res.status(404).json({
          success: false,
          message: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update card',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteCard(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Card ID is required',
        });
        return;
      }

      await cardService.deleteCard(id);
      
      res.status(200).json({
        success: true,
        message: 'Card deleted successfully',
      });
    } catch (error) {
      console.error('Error in deleteCard:', error);
      
      if (error instanceof Error && error.message === 'Card not found') {
        res.status(404).json({
          success: false,
          message: 'Card not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete card',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new CardController();
