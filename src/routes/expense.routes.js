import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller';

const router = Router();

router.post('/expenses', expenseController.addExpense);
router.get('/expenses/:id', expenseController.getExpense);
router.put('/expenses/:id', expenseController.updateExpense);
router.delete('/expenses/:id', expenseController.deleteExpense);

export default router;