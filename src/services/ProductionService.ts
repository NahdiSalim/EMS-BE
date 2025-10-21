import { Database } from 'firebase/database';
import { Production, CreateProductionData, UpdateProductionData, ProductionFilters } from '../models/Production';
import { database } from '../config/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';


const COLLECTION_NAME = 'productions';

export class ProductionService {
  private db: Database;

  constructor() {
    this.db = database;
    console.log('ProductionService initialized with database:', this.db ? 'connected' : 'not connected');
  }

  async getAllProductions(): Promise<Production[]> {
    try {
      console.log('=== ProductionService.getAllProductions() called ===');
      console.log('Database instance:', this.db ? 'connected' : 'not connected');
      console.log('Collection name:', COLLECTION_NAME);
      
      const productionsRef = ref(this.db, COLLECTION_NAME);
      console.log('Reference created:', productionsRef);
      
      const snapshot = await get(productionsRef);
      console.log('Snapshot retrieved:', snapshot.exists());
      
      if (!snapshot.exists()) {
        console.log('No productions found in database - returning empty array');
        return [];
      }

      const productionsData = snapshot.val();
      console.log('Raw productions data:', productionsData);
      
      const productions = Object.entries(productionsData).map(([id, productionData]: [string, any]) => ({
        id,
        ...productionData,
      }));
      
      console.log('Productions processed successfully:', productions.length);
      return productions;
    } catch (error) {
      console.error('=== ERROR in getAllProductions ===');
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      console.error('Full error object:', error);
      throw new Error(`Failed to fetch productions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getProductionsWithFilters(filters: ProductionFilters): Promise<Production[]> {
    try {
      console.log('Fetching productions with filters:', filters);
      const allProductions = await this.getAllProductions();
      
      let filteredProductions = allProductions;

      // Apply filters
      if (filters.userId) {
        filteredProductions = filteredProductions.filter(p => p.userId === filters.userId);
      }
      
      if (filters.line) {
        filteredProductions = filteredProductions.filter(p => p.line === filters.line);
      }
      
      if (filters.cardCode) {
        filteredProductions = filteredProductions.filter(p => 
          p.cardUniqueNumber.toLowerCase().includes(filters.cardCode!.toLowerCase())
        );
      }
      
      if (filters.role) {
        filteredProductions = filteredProductions.filter(p => p.userRole === filters.role);
      }
      
      if (filters.dateFrom) {
        filteredProductions = filteredProductions.filter(p => p.date >= filters.dateFrom!);
      }
      
      if (filters.dateTo) {
        filteredProductions = filteredProductions.filter(p => p.date <= filters.dateTo!);
      }

      console.log(`Found ${filteredProductions.length} productions matching filters`);
      return filteredProductions;
    } catch (error) {
      console.error('Error fetching productions with filters:', error);
      throw new Error('Failed to fetch productions with filters');
    }
  }

  async getProductionById(id: string): Promise<Production | null> {
    try {
      const productionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(productionRef);
      
      if (!snapshot.exists()) {
        return null;
      }

      return {
        id,
        ...snapshot.val(),
      };
    } catch (error) {
      console.error(`Error fetching production with id ${id}:`, error);
      throw new Error('Failed to fetch production');
    }
  }

  async getProductionByCardCode(cardCode: string): Promise<Production[]> {
    try {
      console.log('Fetching productions by card code:', cardCode);
      const allProductions = await this.getAllProductions();
      
      const filteredProductions = allProductions.filter(p => 
        p.cardUniqueNumber.toLowerCase().includes(cardCode.toLowerCase())
      );

      console.log(`Found ${filteredProductions.length} productions matching card code: ${cardCode}`);
      return filteredProductions;
    } catch (error) {
      console.error(`Error fetching productions by card code ${cardCode}:`, error);
      throw new Error('Failed to fetch productions by card code');
    }
  }

  async createProduction(productionData: CreateProductionData): Promise<Production> {
    try {
      console.log('Creating production with data:', productionData);
      
      // Get user name and role
      const userRef = ref(this.db, `users/${productionData.userId}`);
      const userSnapshot = await get(userRef);
      
      if (!userSnapshot.exists()) {
        throw new Error('User not found');
      }
      
      const userData = userSnapshot.val();
      const userName = `${userData.prenom} ${userData.nom}`;
      const userRole = userData.role;

      // Get client name
      const clientRef = ref(this.db, `clients/${productionData.clientId}`);
      const clientSnapshot = await get(clientRef);
      
      if (!clientSnapshot.exists()) {
        throw new Error('Client not found');
      }
      
      const clientData = clientSnapshot.val();
      const clientName = clientData.nom;

      // Get card unique number
      const cardRef = ref(this.db, `cards/${productionData.cardId}`);
      const cardSnapshot = await get(cardRef);
      
      if (!cardSnapshot.exists()) {
        throw new Error('Card not found');
      }
      
      const cardData = cardSnapshot.val();
      const cardUniqueNumber = cardData.uniqueNumber;

      const productionsRef = ref(this.db, COLLECTION_NAME);
      const newProductionRef = push(productionsRef);
      
      if (!newProductionRef.key) {
        throw new Error('Failed to generate production ID');
      }

      const now = new Date().toISOString();
      const newProduction: Production = {
        id: newProductionRef.key,
        ...productionData,
        userName,
        userRole,
        clientName,
        cardUniqueNumber,
        createdAt: now,
        updatedAt: now,
      };

      console.log('Saving production to database:', newProduction);
      await set(newProductionRef, newProduction);
      console.log('Production created successfully with ID:', newProduction.id);
      return newProduction;
    } catch (error) {
      console.error('Error creating production:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to create production');
    }
  }

  async updateProduction(id: string, productionData: UpdateProductionData): Promise<Production> {
    try {
      const productionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(productionRef);
      
      if (!snapshot.exists()) {
        throw new Error('Production not found');
      }

      const existingProduction = snapshot.val();
      
      // Update related data if needed
      let userName = existingProduction.userName;
      let userRole = existingProduction.userRole;
      let clientName = existingProduction.clientName;
      let cardUniqueNumber = existingProduction.cardUniqueNumber;

      if (productionData.userId && productionData.userId !== existingProduction.userId) {
        const userRef = ref(this.db, `users/${productionData.userId}`);
        const userSnapshot = await get(userRef);
        
        if (!userSnapshot.exists()) {
          throw new Error('User not found');
        }
        
        const userData = userSnapshot.val();
        userName = `${userData.prenom} ${userData.nom}`;
        userRole = userData.role;
      }

      if (productionData.clientId && productionData.clientId !== existingProduction.clientId) {
        const clientRef = ref(this.db, `clients/${productionData.clientId}`);
        const clientSnapshot = await get(clientRef);
        
        if (!clientSnapshot.exists()) {
          throw new Error('Client not found');
        }
        
        const clientData = clientSnapshot.val();
        clientName = clientData.nom;
      }

      if (productionData.cardId && productionData.cardId !== existingProduction.cardId) {
        const cardRef = ref(this.db, `cards/${productionData.cardId}`);
        const cardSnapshot = await get(cardRef);
        
        if (!cardSnapshot.exists()) {
          throw new Error('Card not found');
        }
        
        const cardData = cardSnapshot.val();
        cardUniqueNumber = cardData.uniqueNumber;
      }

      const updatedProduction = {
        ...existingProduction,
        ...productionData,
        userName,
        userRole,
        clientName,
        cardUniqueNumber,
        updatedAt: new Date().toISOString(),
      };

      await update(productionRef, updatedProduction);
      
      return {
        id,
        ...updatedProduction,
      };
    } catch (error) {
      console.error(`Error updating production with id ${id}:`, error);
      throw new Error('Failed to update production');
    }
  }

  async deleteProduction(id: string): Promise<void> {
    try {
      const productionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(productionRef);
      
      if (!snapshot.exists()) {
        throw new Error('Production not found');
      }

      await remove(productionRef);
    } catch (error) {
      console.error(`Error deleting production with id ${id}:`, error);
      throw new Error('Failed to delete production');
    }
  }
}

const productionService = new ProductionService();
export default productionService;
