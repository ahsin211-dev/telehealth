import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { ALL_ENTITIES } from '../entities';

config();

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: ALL_ENTITIES,
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
