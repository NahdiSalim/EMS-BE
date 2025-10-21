import { Request, Response } from 'express';
import clientService from '../services/ClientService';
import { CreateClientData, UpdateClientData } from '../models/Client';

export class ClientController {
  async getAllClients(req: Request, res: Response): Promise<void> {
    try {
      const clients = await clientService.getAllClients();
      res.status(200).json({
        success: true,
        data: clients,
      });
    } catch (error) {
      console.error('Error in getAllClients:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch clients',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getClientById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Client ID is required',
        });
        return;
      }

      const client = await clientService.getClientById(id);
      
      if (!client) {
        res.status(404).json({
          success: false,
          message: 'Client not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: client,
      });
    } catch (error) {
      console.error('Error in getClientById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch client',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createClient(req: Request, res: Response): Promise<void> {
    try {
      const clientData: CreateClientData = req.body;

      // Validate required fields
      if (!clientData.nom || !clientData.email || !clientData.phone || !clientData.adresse || !clientData.contactPrincipal) {
        res.status(400).json({
          success: false,
          message: 'Nom, email, phone, adresse, and contactPrincipal are required fields',
        });
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(clientData.email)) {
        res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
        return;
      }

      const newClient = await clientService.createClient(clientData);
      
      res.status(201).json({
        success: true,
        data: newClient,
        message: 'Client created successfully',
      });
    } catch (error) {
      console.error('Error in createClient:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create client',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const clientData: UpdateClientData = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Client ID is required',
        });
        return;
      }

      // Validate email format if provided
      if (clientData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clientData.email)) {
          res.status(400).json({
            success: false,
            message: 'Invalid email format',
          });
          return;
        }
      }

      const updatedClient = await clientService.updateClient(id, clientData);
      
      res.status(200).json({
        success: true,
        data: updatedClient,
        message: 'Client updated successfully',
      });
    } catch (error) {
      console.error('Error in updateClient:', error);
      
      if (error instanceof Error && error.message === 'Client not found') {
        res.status(404).json({
          success: false,
          message: 'Client not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update client',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Client ID is required',
        });
        return;
      }

      await clientService.deleteClient(id);
      
      res.status(200).json({
        success: true,
        message: 'Client deleted successfully',
      });
    } catch (error) {
      console.error('Error in deleteClient:', error);
      
      if (error instanceof Error && error.message === 'Client not found') {
        res.status(404).json({
          success: false,
          message: 'Client not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete client',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new ClientController();
