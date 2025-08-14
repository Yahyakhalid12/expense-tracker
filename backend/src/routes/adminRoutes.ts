import express from 'express';
import { 
  getAdminStats,
  getAllUsers,
  getUserDetails,
  createUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
  getAllCategories,
  createGlobalCategory,
  updateGlobalCategory,
  deleteGlobalCategory
} from '../controllers/adminController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// All admin routes require authentication
router.use(authenticateToken);

// Dashboard statistics
router.get('/stats', getAdminStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserDetails);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

// Category management
router.get('/categories', getAllCategories);
router.post('/categories', createGlobalCategory);
router.put('/categories/:id', updateGlobalCategory);
router.delete('/categories/:id', deleteGlobalCategory);

export default router;
