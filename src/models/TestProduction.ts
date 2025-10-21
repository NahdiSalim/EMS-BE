export type ErrorType = 'Erroné' | 'Inverse' | 'Soulevé' | 'Court Circuit' | 'Décalé' | "a l'envers" | 'patte du composant pliée';

export interface TestProduction {
  id: string;
  cardCode: string;
  lotReference: string;
  numAOI: '1' | '2' | '3' | '4';
  userWhoMadeMistake: string; // User ID
  userWhoCaughtError: string; // Free text field
  errorType: ErrorType;
  position: string;
  zone: string;
  errorDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestProductionInput {
  cardCode: string;
  lotReference: string;
  numAOI: '1' | '2' | '3' | '4';
  userWhoMadeMistake: string;
  userWhoCaughtError: string;
  errorType: ErrorType;
  position: string;
  zone: string;
  errorDescription: string;
}

