import Expense from '../models/Expense';
import ExpenseSplit from '../models/ExpenseSplit';
import Balance from '../models/Balance';

export const addExpense = async (req, res) => {
  // 1. Initialize a Database Transaction
  const t = await Expense.sequelize.transaction();

  try {
    const { name, total_value, currency, payer_id, splits } = req.body;

    const totalSplits = splits.reduce((sum, split) => sum + parseFloat(split.amount_owed), 0);
    if (totalSplits !== parseFloat(total_value)) {
      return res.status(400).json({ success: false, message: 'Splits do not add up to total value' });
    }

    // 2. Create the overarching Expense
    const expense = await Expense.create({
      name,
      total_value,
      currency: currency || 'INR',
      creator_id: payer_id
    }, { transaction: t });

    // 3. Loop through each person involved in the split
    for (const split of splits) {
      const amountOwed = parseFloat(split.amount_owed);
      const amountPaid = split.user_id === payer_id ? parseFloat(total_value) : 0;

      await ExpenseSplit.create({
        expense_id: expense.id,
        user_id: split.user_id,
        amount_paid: amountPaid,
        amount_owed: amountOwed
      }, { transaction: t });

      // 4. Update the high-speed Balance Ledger (if they aren't the payer)
      if (split.user_id !== payer_id && amountOwed > 0) {
        
        // Scenario A: Does the payer actually owe THIS user from a previous expense?
        let reverseBalance = await Balance.findOne({
          where: { lender_id: split.user_id, borrower_id: payer_id },
          transaction: t
        });

        if (reverseBalance) {
          const revAmount = parseFloat(reverseBalance.amount);
          if (revAmount > amountOwed) {
            // Payer still owes them, just less now
            reverseBalance.amount = revAmount - amountOwed;
            await reverseBalance.save({ transaction: t });
          } else if (revAmount === amountOwed) {
            // They are perfectly even! Wipe the debt.
            await reverseBalance.destroy({ transaction: t });
          } else {
            // The new debt wipes the old debt and then some. Flip the relationship!
            await reverseBalance.destroy({ transaction: t });
            await Balance.create({
              lender_id: payer_id,
              borrower_id: split.user_id,
              amount: amountOwed - revAmount
            }, { transaction: t });
          }
        } else {
          // Scenario B: Normal debt accumulation
          let existingBalance = await Balance.findOne({
            where: { lender_id: payer_id, borrower_id: split.user_id },
            transaction: t
          });

          if (existingBalance) {
            existingBalance.amount = parseFloat(existingBalance.amount) + amountOwed;
            await existingBalance.save({ transaction: t });
          } else {
            // Brand new debt relationship
            await Balance.create({
              lender_id: payer_id,
              borrower_id: split.user_id,
              amount: amountOwed
            }, { transaction: t });
          }
        }
      }
    }

    // 5. If everything worked perfectly, commit the transaction to the database
    await t.commit();
    res.status(201).json({ success: true, message: 'Expense added successfully', expense });

  } catch (error) {
    // 6. If ANYTHING fails, roll back all database changes so data isn't corrupted
    await t.rollback();
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};


export const getExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByPk(id, {
      include: [{ model: ExpenseSplit }] // This pulls in the details of who owes what!
    });

    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.status(200).json({ success: true, expense });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date } = req.body; // For MVP, we allow updating the metadata

    const expense = await Expense.findByPk(id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    // Update fields if provided
    if (name) expense.name = name;
    if (date) expense.date = date;
    
    await expense.save();
    
    // Note: To keep the MVP scoped, modifying the actual financial splits after creation 
    // requires a complex ledger-reversal algorithm which is typically handled in a later phase.

    res.status(200).json({ success: true, message: 'Expense metadata updated', expense });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Sequelize will automatically delete the linked ExpenseSplits if cascading is set up,
    // but destroying the main record fulfills the MVP requirement.
    const deleted = await Expense.destroy({ where: { id } });
    
    if (!deleted) return res.status(404).json({ success: false, message: 'Expense not found' });

    res.status(200).json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};