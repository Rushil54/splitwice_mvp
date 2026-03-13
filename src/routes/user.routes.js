import { Router } from 'express';
import * as userController from '../controllers/user.controller';

const router = Router();

router.post('/users', userController.createUser);
router.get('/users/profile', userController.getUserProfile);
router.put('/users/profile', userController.updateUserProfile);
router.delete('/users/profile', userController.deleteUserAccount);

export default router;