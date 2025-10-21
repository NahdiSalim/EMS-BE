import { Database } from 'firebase/database';
import { Client, CreateClientData, UpdateClientData } from '../models/Client';
import { database } from '../config/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

const COLLECTION_NAME = 'clients';

export class ClientService {
  private db: Database;

  constructor() {
    this.db = database;
    console.log('ClientService initialized with database:', this.db ? 'connected' : 'not connected');
  }

  async getAllClients(): Promise<Client[]> {
    try {
      console.log('Fetching all clients from collection:', COLLECTION_NAME);
      const clientsRef = ref(this.db, COLLECTION_NAME);
      const snapshot = await get(clientsRef);
      
      console.log('Snapshot exists:', snapshot.exists());
      console.log('Snapshot value:', snapshot.val());
      
      if (!snapshot.exists()) {
        console.log('No clients found in database');
        return [];
      }

      const clientsData = snapshot.val();
      const clients = Object.entries(clientsData).map(([id, clientData]: [string, any]) => ({
        id,
        ...clientData,
      }));
      
      console.log('Clients fetched successfully:', clients.length);
      return clients;
    } catch (error) {
      console.error('Error fetching clients:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to fetch clients');
    }
  }

  async getClientById(id: string): Promise<Client | null> {
    try {
      const clientRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(clientRef);
      
      if (!snapshot.exists()) {
        return null;
      }

      return {
        id,
        ...snapshot.val(),
      };
    } catch (error) {
      console.error(`Error fetching client with id ${id}:`, error);
      throw new Error('Failed to fetch client');
    }
  }

  async createClient(clientData: CreateClientData): Promise<Client> {
    try {
      console.log('Creating client with data:', clientData);
      const clientsRef = ref(this.db, COLLECTION_NAME);
      const newClientRef = push(clientsRef);
      
      if (!newClientRef.key) {
        throw new Error('Failed to generate client ID');
      }

      const now = new Date().toISOString();
      const newClient: Client = {
        id: newClientRef.key,
        ...clientData,
        createdAt: now,
        updatedAt: now,
      };

      console.log('Saving client to database:', newClient);
      await set(newClientRef, newClient);
      console.log('Client created successfully with ID:', newClient.id);
      return newClient;
    } catch (error) {
      console.error('Error creating client:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to create client');
    }
  }

  async updateClient(id: string, clientData: UpdateClientData): Promise<Client> {
    try {
      const clientRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(clientRef);
      
      if (!snapshot.exists()) {
        throw new Error('Client not found');
      }

      const existingClient = snapshot.val();
      const updatedClient = {
        ...existingClient,
        ...clientData,
        updatedAt: new Date().toISOString(),
      };

      await update(clientRef, updatedClient);
      
      return {
        id,
        ...updatedClient,
      };
    } catch (error) {
      console.error(`Error updating client with id ${id}:`, error);
      throw new Error('Failed to update client');
    }
  }

  async deleteClient(id: string): Promise<void> {
    try {
      const clientRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(clientRef);
      
      if (!snapshot.exists()) {
        throw new Error('Client not found');
      }

      await remove(clientRef);
    } catch (error) {
      console.error(`Error deleting client with id ${id}:`, error);
      throw new Error('Failed to delete client');
    }
  }
}

export default new ClientService();
