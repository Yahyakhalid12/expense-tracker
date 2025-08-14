import express from 'express';
import {
  getCurrentBudget,
  createOrUpdateBudget,
  updateCategoryAllocation,
  getBudgetHistory,
  deleteBudget,
  recalculateBudget
} from '../controllers/budgetController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Budget routes
router.get('/', getCurrentBudget);
router.post('/', createOrUpdateBudget);
router.put('/categories', updateCategoryAllocation);
router.get('/history', getBudgetHistory);
router.delete('/:id', deleteBudget);
router.post('/recalculate', recalculateBudget);

export default router;
