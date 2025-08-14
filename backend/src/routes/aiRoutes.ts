import express from 'express';
import { 
  predictExpenseCategory, 
  getExpenseInsights 
} from '../controllers/aiController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// All AI routes require authentication
router.use(authenticateToken);

router.post('/predict-category', predictExpenseCategory);
router.get('/insights', getExpenseInsights);

export default router; 