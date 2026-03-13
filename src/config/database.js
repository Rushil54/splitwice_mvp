import dotenv from 'dotenv';
dotenv.config();

export default {
  dialect: process.env.DB_DIALECT || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres', 
  database: process.env.DB_NAME || 'splitwise_mvp',
  logging: false, 
};