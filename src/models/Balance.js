import Sequelize, { Model } from 'sequelize';

class Balance extends Model {
  static init(sequelize) {
    super.init({
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      lender_id: { type: Sequelize.INTEGER, allowNull: false },
      borrower_id: { type: Sequelize.INTEGER, allowNull: false },
      amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false }
    }, {
      sequelize,
      tableName: 'balances',
      timestamps: true
    });
    return this;
  }

  static associate(models) {
    this.belongsTo(models.User, { as: 'Lender', foreignKey: 'lender_id' });
    this.belongsTo(models.User, { as: 'Borrower', foreignKey: 'borrower_id' });
  }
}

export default Balance;