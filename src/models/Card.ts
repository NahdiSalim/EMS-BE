export interface Card {
  id: string;
  clientId: string;
  clientName: string; // For display purposes
  uniqueNumber: string;
  modelName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardData {
  clientId: string;
  uniqueNumber: string;
  modelName: string;
}

export interface UpdateCardData {
  clientId?: string;
  uniqueNumber?: string;
  modelName?: string;
}
