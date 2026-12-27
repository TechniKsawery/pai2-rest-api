import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  register,
  login,
  getMe,
  updateMe,
  deleteMe
} from '../controllers/personsController';

const router = Router();

router.post('/register', register);
router.post('/login', login);

router.get('/me', authMiddleware, getMe);
router.put('/me', authMiddleware, updateMe);
router.delete('/me', authMiddleware, deleteMe);

export default router; 