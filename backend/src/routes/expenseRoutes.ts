import express from 'express';
import { 
  addExpense, 
  getExpenses, 
  updateExpense, 
  deleteExpense 
} from '../controllers/expenseController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// All expense routes require authentication
router.use(authenticateToken);

router.get('/', getExpenses);
router.post('/', addExpense);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;
