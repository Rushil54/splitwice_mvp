import User from '../models/User';
import bcrypt from 'bcryptjs';

export const createUser = async (req, res) => {
  try {
    const { email, password, default_currency } = req.body;

    // 1. Basic input validation
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required.' 
      });
    }

    // 2. Hash the password for security
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Save the user to the database
    const user = await User.create({
      email,
      password: hashedPassword,
      default_currency: default_currency || 'INR' // Defaults to INR if not provided
    });

    // 4. Return success
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        default_currency: user.default_currency
      }
    });

  } catch (error) {
    // Catch if they try to register an email that already exists
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        success: false, 
        message: 'A user with this email already exists.' 
      });
    }
    
    // Catch any other server errors
    console.error(error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};


export const getUserProfile = async (req, res) => {
  try {
    const userId = req.headers['user-id'];
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const user = await User.findByPk(userId, { attributes: ['id', 'email', 'default_currency', 'createdAt'] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.headers['user-id'];
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { email, default_currency } = req.body;
    
    // Find the user and update their details
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (email) user.email = email;
    if (default_currency) user.default_currency = default_currency;
    
    await user.save();

    res.status(200).json({ success: true, message: 'Profile updated', user: { id: user.id, email: user.email, default_currency: user.default_currency } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteUserAccount = async (req, res) => {
  try {
    const userId = req.headers['user-id'];
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const deleted = await User.destroy({ where: { id: userId } });
    if (!deleted) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};