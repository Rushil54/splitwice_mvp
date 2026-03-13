import Sequelize, { Model } from 'sequelize';

class User extends Model {
  static init(sequelize) {
    super.init({
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: Sequelize.STRING, unique: true, allowNull: false, validate: { isEmail: true } },
      password: { type: Sequelize.STRING, allowNull: false },
      default_currency: { type: Sequelize.STRING, defaultValue: 'INR' }
    }, {
      sequelize,
      tableName: 'users',
      timestamps: true
    });
    return this;
  }

  static associate(models) {
    this.hasMany(models.Expense, { foreignKey: 'creator_id' });
    this.hasMany(models.ExpenseSplit, { foreignKey: 'user_id' });
    this.hasMany(models.Balance, { foreignKey: 'lender_id', as: 'LenderBalances' });
    this.hasMany(models.Balance, { foreignKey: 'borrower_id', as: 'BorrowerBalances' });
  }
}

export default User;