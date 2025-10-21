import { Request, Response } from 'express';
import userService from '../services/UserService';
import { CreateUserData, UpdateUserData } from '../models/User';

export class UserController {
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await userService.getAllUsers();
      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
        return;
      }

      const user = await userService.getUserById(id);
      
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error('Error in getUserById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserData = req.body;

      // Validate required fields
      if (!userData.nom || !userData.prenom || !userData.role) {
        res.status(400).json({
          success: false,
          message: 'Nom, prénom, and role are required fields',
        });
        return;
      }

      // Validate role
      const validRoles = ['conducteur machine', 'avant four', 'AOI'];
      if (!validRoles.includes(userData.role)) {
        res.status(400).json({
          success: false,
          message: 'Invalid role. Must be one of: conducteur machine, avant four, AOI',
        });
        return;
      }

      const newUser = await userService.createUser(userData);
      
      res.status(201).json({
        success: true,
        data: newUser,
        message: 'User created successfully',
      });
    } catch (error) {
      console.error('Error in createUser:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userData: UpdateUserData = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
        return;
      }

      // Validate role if provided
      if (userData.role) {
        const validRoles = ['conducteur machine', 'avant four', 'AOI'];
        if (!validRoles.includes(userData.role)) {
          res.status(400).json({
            success: false,
            message: 'Invalid role. Must be one of: conducteur machine, avant four, AOI',
          });
          return;
        }
      }

      const updatedUser = await userService.updateUser(id, userData);
      
      res.status(200).json({
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      });
    } catch (error) {
      console.error('Error in updateUser:', error);
      
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update user',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
        return;
      }

      await userService.deleteUser(id);
      
      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      console.error('Error in deleteUser:', error);
      
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new UserController();
