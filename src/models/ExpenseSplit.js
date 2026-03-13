import Sequelize, { Model } from 'sequelize';

class ExpenseSplit extends Model {
  static init(sequelize) {
    super.init({
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      expense_id: { type: Sequelize.INTEGER, allowNull: false },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      amount_paid: { type: Sequelize.DECIMAL(10, 2), defaultValue: 0.00 },
      amount_owed: { type: Sequelize.DECIMAL(10, 2), allowNull: false }
    }, {
      sequelize,
      tableName: 'expense_splits',
      timestamps: true
    });
    return this;
  }

  static associate(models) {
    this.belongsTo(models.Expense, { foreignKey: 'expense_id' });
    this.belongsTo(models.User, { foreignKey: 'user_id' });
  }
}

export default ExpenseSplit;