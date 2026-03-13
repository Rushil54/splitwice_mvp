import Sequelize, { Model } from 'sequelize';

class Expense extends Model {
  static init(sequelize) {
    super.init({
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING, allowNull: false },
      total_value: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      currency: { type: Sequelize.STRING, defaultValue: 'INR' },
      date: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      creator_id: { type: Sequelize.INTEGER, allowNull: false }
    }, {
      sequelize,
      tableName: 'expenses',
      timestamps: true
    });
    return this;
  }

  static associate(models) {
    this.belongsTo(models.User, { foreignKey: 'creator_id' });
    this.hasMany(models.ExpenseSplit, { foreignKey: 'expense_id' });
  }
}

export default Expense;