import { Router } from 'express';
import * as balanceController from '../controllers/balance.controller';

const router = Router();

// Endpoint will be GET http://localhost:3000/balances
router.get('/balances', balanceController.getBalances);

export default router;