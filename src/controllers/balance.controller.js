import Balance from '../models/Balance';
import User from '../models/User';

export const getBalances = async (req, res) => {
  try {
    // 1. Simulate Auth: Grab the logged-in user's ID from the headers
    const userId = req.headers['user-id'];

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized: Please provide a user-id header' 
      });
    }

    // 2. Fetch people who owe ME money (I am the lender)
    const owedToMe = await Balance.findAll({
      where: { lender_id: userId },
      include: [{ 
        model: User, 
        as: 'Borrower', 
        attributes: ['id', 'email'] 
      }],
      attributes: ['amount'] 
    });

    // 3. Fetch people I owe money to (I am the borrower)
    const iOwe = await Balance.findAll({
      where: { borrower_id: userId },
      include: [{ 
        model: User, 
        as: 'Lender', 
        attributes: ['id', 'email'] 
      }],
      attributes: ['amount']
    });

    // 4. Send the formatted report
    res.status(200).json({
      success: true,
      balances: {
        friends_who_owe_you: owedToMe,
        you_owe_friends: iOwe
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};