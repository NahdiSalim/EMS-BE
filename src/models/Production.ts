export type UserRole = 'conducteur machine' | 'avant four' | 'AOI';
export type ProductionLine = 'line1' | 'line2' | 'line3' | 'line4' | 'line5';

export interface ProductionError {
  type: 'Erroné' | 'Inverse' | 'Soulevé' | 'Court Circuit' | 'Décalé' | "a l'envers" | 'patte du composant pliée';
  quantity: number;
  description?: string;
}

export interface Production {
  id: string;
  date: string; // ISO date string
  userId: string;
  userName: string;
  userRole: UserRole;
  line: ProductionLine;
  clientId: string;
  clientName: string;
  cardId: string;
  cardUniqueNumber: string;
  referenceDuLot: string;
  cardsProduced: number;
  hasDefects: boolean; // Only for AOI users
  defects?: ProductionError[]; // Only for AOI users when hasDefects is true
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductionData {
  date: string;
  userId: string;
  line: ProductionLine;
  clientId: string;
  cardId: string;
  referenceDuLot: string;
  cardsProduced: number;
  hasDefects: boolean;
  defects?: ProductionError[];
}

export interface UpdateProductionData {
  date?: string;
  userId?: string;
  line?: ProductionLine;
  clientId?: string;
  cardId?: string;
  referenceDuLot?: string;
  cardsProduced?: number;
  hasDefects?: boolean;
  defects?: ProductionError[];
}

export interface ProductionFilters {
  userId?: string;
  line?: ProductionLine;
  cardCode?: string;
  role?: UserRole;
  dateFrom?: string;
  dateTo?: string;
}
