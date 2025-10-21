import { Database } from 'firebase/database';
import { TestProduction, TestProductionInput } from '../models/TestProduction';
import { database } from '../config/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

const COLLECTION_NAME = 'testProductions';

export class TestProductionService {
  private db: Database;

  constructor() {
    this.db = database;
    console.log('TestProductionService initialized with database:', this.db ? 'connected' : 'not connected');
  }

  async getAllTestProductions(): Promise<TestProduction[]> {
    try {
      console.log('=== TestProductionService.getAllTestProductions() called ===');
      
      const testProductionsRef = ref(this.db, COLLECTION_NAME);
      const snapshot = await get(testProductionsRef);
      
      if (!snapshot.exists()) {
        console.log('No test productions found in database - returning empty array');
        return [];
      }

      const testProductionsData = snapshot.val();
      console.log('Test Productions data retrieved:', Object.keys(testProductionsData).length, 'items');

      const testProductions: TestProduction[] = Object.entries(testProductionsData).map(([id, data]: [string, any]) => ({
        id,
        cardCode: data.cardCode,
        lotReference: data.lotReference,
        numAOI: data.numAOI,
        userWhoMadeMistake: data.userWhoMadeMistake,
        userWhoCaughtError: data.userWhoCaughtError,
        errorType: data.errorType,
        position: data.position,
        zone: data.zone,
        errorDescription: data.errorDescription,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      }));

      return testProductions;
    } catch (error) {
      console.error('Error in getAllTestProductions:', error);
      throw error;
    }
  }

  async getTestProductionById(id: string): Promise<TestProduction | null> {
    try {
      const testProductionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(testProductionRef);

      if (!snapshot.exists()) {
        return null;
      }

      const data = snapshot.val();
      return {
        id,
        cardCode: data.cardCode,
        lotReference: data.lotReference,
        numAOI: data.numAOI,
        userWhoMadeMistake: data.userWhoMadeMistake,
        userWhoCaughtError: data.userWhoCaughtError,
        errorType: data.errorType,
        position: data.position,
        zone: data.zone,
        errorDescription: data.errorDescription,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    } catch (error) {
      console.error('Error getting test production by ID:', error);
      throw error;
    }
  }

  async createTestProduction(testProductionData: TestProductionInput): Promise<TestProduction> {
    try {
      const testProductionsRef = ref(this.db, COLLECTION_NAME);
      const newTestProductionRef = push(testProductionsRef);
      const id = newTestProductionRef.key;

      if (!id) {
        throw new Error('Failed to generate test production ID');
      }

      const now = new Date().toISOString();
      const testProduction: TestProduction = {
        id,
        ...testProductionData,
        createdAt: now,
        updatedAt: now,
      };

      await set(newTestProductionRef, testProduction);
      return testProduction;
    } catch (error) {
      console.error('Error creating test production:', error);
      throw error;
    }
  }

  async updateTestProduction(id: string, testProductionData: Partial<TestProductionInput>): Promise<TestProduction> {
    try {
      const testProductionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(testProductionRef);

      if (!snapshot.exists()) {
        throw new Error('Test production not found');
      }

      const updatedData = {
        ...testProductionData,
        updatedAt: new Date().toISOString(),
      };

      await update(testProductionRef, updatedData);

      const updatedSnapshot = await get(testProductionRef);
      const data = updatedSnapshot.val();

      return {
        id,
        cardCode: data.cardCode,
        lotReference: data.lotReference,
        numAOI: data.numAOI,
        userWhoMadeMistake: data.userWhoMadeMistake,
        userWhoCaughtError: data.userWhoCaughtError,
        errorType: data.errorType,
        position: data.position,
        zone: data.zone,
        errorDescription: data.errorDescription,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    } catch (error) {
      console.error('Error updating test production:', error);
      throw error;
    }
  }

  async deleteTestProduction(id: string): Promise<void> {
    try {
      const testProductionRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(testProductionRef);

      if (!snapshot.exists()) {
        throw new Error('Test production not found');
      }

      await remove(testProductionRef);
    } catch (error) {
      console.error('Error deleting test production:', error);
      throw error;
    }
  }
}

export default new TestProductionService();

