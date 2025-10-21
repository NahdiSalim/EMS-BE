export interface User {
  id: string;
  nom: string;
  prenom: string;
  role: 'conducteur machine' | 'avant four' | 'AOI';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  nom: string;
  prenom: string;
  role: 'conducteur machine' | 'avant four' | 'AOI';
  notes?: string;
}

export interface UpdateUserData {
  nom?: string;
  prenom?: string;
  role?: 'conducteur machine' | 'avant four' | 'AOI';
  notes?: string;
}
