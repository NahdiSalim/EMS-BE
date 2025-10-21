import { Database } from 'firebase/database';
import { Card, CreateCardData, UpdateCardData } from '../models/Card';
import { database } from '../config/firebase';
import { ref, get, set, push, remove, update, query, orderByChild, equalTo } from 'firebase/database';

const COLLECTION_NAME = 'cards';

export class CardService {
  private db: Database;

  constructor() {
    this.db = database;
    console.log('CardService initialized with database:', this.db ? 'connected' : 'not connected');
  }

  async getAllCards(): Promise<Card[]> {
    try {
      console.log('Fetching all cards from collection:', COLLECTION_NAME);
      const cardsRef = ref(this.db, COLLECTION_NAME);
      const snapshot = await get(cardsRef);
      
      console.log('Snapshot exists:', snapshot.exists());
      console.log('Snapshot value:', snapshot.val());
      
      if (!snapshot.exists()) {
        console.log('No cards found in database');
        return [];
      }

      const cardsData = snapshot.val();
      const cards = Object.entries(cardsData).map(([id, cardData]: [string, any]) => ({
        id,
        ...cardData,
      }));
      
      console.log('Cards fetched successfully:', cards.length);
      return cards;
    } catch (error) {
      console.error('Error fetching cards:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to fetch cards');
    }
  }

  async getCardById(id: string): Promise<Card | null> {
    try {
      const cardRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(cardRef);
      
      if (!snapshot.exists()) {
        return null;
      }

      return {
        id,
        ...snapshot.val(),
      };
    } catch (error) {
      console.error(`Error fetching card with id ${id}:`, error);
      throw new Error('Failed to fetch card');
    }
  }

  async getCardsByClientId(clientId: string): Promise<Card[]> {
    try {
      console.log('Fetching cards for client:', clientId);
      const cardsRef = ref(this.db, COLLECTION_NAME);
      const snapshot = await get(cardsRef);
      
      if (!snapshot.exists()) {
        return [];
      }

      const cardsData = snapshot.val();
      const cards = Object.entries(cardsData)
        .map(([id, cardData]: [string, any]) => ({
          id,
          ...cardData,
        }))
        .filter(card => card.clientId === clientId);
      
      console.log(`Found ${cards.length} cards for client ${clientId}`);
      return cards;
    } catch (error) {
      console.error(`Error fetching cards for client ${clientId}:`, error);
      throw new Error('Failed to fetch cards for client');
    }
  }

  async createCard(cardData: CreateCardData): Promise<Card> {
    try {
      console.log('Creating card with data:', cardData);
      
      // First, get the client name for display purposes
      const clientRef = ref(this.db, `clients/${cardData.clientId}`);
      const clientSnapshot = await get(clientRef);
      
      if (!clientSnapshot.exists()) {
        throw new Error('Client not found');
      }
      
      const clientData = clientSnapshot.val();
      const clientName = clientData.nom;

      const cardsRef = ref(this.db, COLLECTION_NAME);
      const newCardRef = push(cardsRef);
      
      if (!newCardRef.key) {
        throw new Error('Failed to generate card ID');
      }

      const now = new Date().toISOString();
      const newCard: Card = {
        id: newCardRef.key,
        ...cardData,
        clientName,
        createdAt: now,
        updatedAt: now,
      };

      console.log('Saving card to database:', newCard);
      await set(newCardRef, newCard);
      console.log('Card created successfully with ID:', newCard.id);
      return newCard;
    } catch (error) {
      console.error('Error creating card:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to create card');
    }
  }

  async updateCard(id: string, cardData: UpdateCardData): Promise<Card> {
    try {
      const cardRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(cardRef);
      
      if (!snapshot.exists()) {
        throw new Error('Card not found');
      }

      const existingCard = snapshot.val();
      
      // If clientId is being updated, get the new client name
      let clientName = existingCard.clientName;
      if (cardData.clientId && cardData.clientId !== existingCard.clientId) {
        const clientRef = ref(this.db, `clients/${cardData.clientId}`);
        const clientSnapshot = await get(clientRef);
        
        if (!clientSnapshot.exists()) {
          throw new Error('Client not found');
        }
        
        const clientData = clientSnapshot.val();
        clientName = clientData.nom;
      }

      const updatedCard = {
        ...existingCard,
        ...cardData,
        clientName,
        updatedAt: new Date().toISOString(),
      };

      await update(cardRef, updatedCard);
      
      return {
        id,
        ...updatedCard,
      };
    } catch (error) {
      console.error(`Error updating card with id ${id}:`, error);
      throw new Error('Failed to update card');
    }
  }

  async deleteCard(id: string): Promise<void> {
    try {
      const cardRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(cardRef);
      
      if (!snapshot.exists()) {
        throw new Error('Card not found');
      }

      await remove(cardRef);
    } catch (error) {
      console.error(`Error deleting card with id ${id}:`, error);
      throw new Error('Failed to delete card');
    }
  }
}

export default new CardService();
