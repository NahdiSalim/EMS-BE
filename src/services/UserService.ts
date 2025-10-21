import { Database } from 'firebase/database';
import { User, CreateUserData, UpdateUserData } from '../models/User';
import { database } from '../config/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

const COLLECTION_NAME = 'users';

export class UserService {
  private db: Database;

  constructor() {
    this.db = database;
    console.log('UserService initialized with database:', this.db ? 'connected' : 'not connected');
  }

  async getAllUsers(): Promise<User[]> {
    try {
      console.log('Fetching all users from collection:', COLLECTION_NAME);
      const usersRef = ref(this.db, COLLECTION_NAME);
      const snapshot = await get(usersRef);
      
      console.log('Snapshot exists:', snapshot.exists());
      console.log('Snapshot value:', snapshot.val());
      
      if (!snapshot.exists()) {
        console.log('No users found in database');
        return [];
      }

      const usersData = snapshot.val();
      const users = Object.entries(usersData).map(([id, userData]: [string, any]) => ({
        id,
        ...userData,
      }));
      
      console.log('Users fetched successfully:', users.length);
      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to fetch users');
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      const userRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(userRef);
      
      if (!snapshot.exists()) {
        return null;
      }

      return {
        id,
        ...snapshot.val(),
      };
    } catch (error) {
      console.error(`Error fetching user with id ${id}:`, error);
      throw new Error('Failed to fetch user');
    }
  }

  async createUser(userData: CreateUserData): Promise<User> {
    try {
      console.log('Creating user with data:', userData);
      const usersRef = ref(this.db, COLLECTION_NAME);
      const newUserRef = push(usersRef);
      
      if (!newUserRef.key) {
        throw new Error('Failed to generate user ID');
      }

      const now = new Date().toISOString();
      const newUser: User = {
        id: newUserRef.key,
        ...userData,
        createdAt: now,
        updatedAt: now,
      };

      console.log('Saving user to database:', newUser);
      await set(newUserRef, newUser);
      console.log('User created successfully with ID:', newUser.id);
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error('Failed to create user');
    }
  }

  async updateUser(id: string, userData: UpdateUserData): Promise<User> {
    try {
      const userRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(userRef);
      
      if (!snapshot.exists()) {
        throw new Error('User not found');
      }

      const existingUser = snapshot.val();
      const updatedUser = {
        ...existingUser,
        ...userData,
        updatedAt: new Date().toISOString(),
      };

      await update(userRef, updatedUser);
      
      return {
        id,
        ...updatedUser,
      };
    } catch (error) {
      console.error(`Error updating user with id ${id}:`, error);
      throw new Error('Failed to update user');
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      const userRef = ref(this.db, `${COLLECTION_NAME}/${id}`);
      const snapshot = await get(userRef);
      
      if (!snapshot.exists()) {
        throw new Error('User not found');
      }

      await remove(userRef);
    } catch (error) {
      console.error(`Error deleting user with id ${id}:`, error);
      throw new Error('Failed to delete user');
    }
  }
}

export default new UserService();
