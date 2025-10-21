export interface Client {
  id: string;
  nom: string;
  email: string;
  phone: string;
  adresse: string;
  contactPrincipal: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientData {
  nom: string;
  email: string;
  phone: string;
  adresse: string;
  contactPrincipal: string;
  notes?: string;
}

export interface UpdateClientData {
  nom?: string;
  email?: string;
  phone?: string;
  adresse?: string;
  contactPrincipal?: string;
  notes?: string;
}
