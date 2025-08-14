import express from 'express';
import {
  getUserSettings,
  updateUserSettings,
  updateSpecificSetting,
  completeUserSetup,
  getAvailableLanguages,
  getAvailableCurrencies,
  resetSettings
} from '../controllers/settingsController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// Public routes (no authentication required)
router.get('/languages', getAvailableLanguages);
router.get('/currencies', getAvailableCurrencies);

// Protected routes (authentication required)
router.use(authenticateToken);

router.get('/', getUserSettings);
router.put('/', updateUserSettings);
router.patch('/:setting', updateSpecificSetting);
router.post('/complete-setup', completeUserSetup);
router.post('/reset', resetSettings);

export default router;
