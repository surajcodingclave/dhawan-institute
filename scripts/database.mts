import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { hashPassword } from '../src/lib/server/password';
import { randomUUID } from 'node:crypto';
import { loadEnvFile } from 'node:process';
import { existsSync } from 'node:fs';
import { configureDatabaseNetwork } from '../src/lib/server/db-network';

if (existsSync('.env.local')) loadEnvFile('.env.local');
configureDatabaseNetwork();
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
try {
  const command = process.argv[2];
  if (command === 'migrate') {
    await pool.query(await readFile(new URL('../db/001_initial.sql', import.meta.url), 'utf8'));
    console.log('Database migration completed');
  } else if (command === 'seed') {
    const email = process.env.SUPER_ADMIN_EMAIL;
    const password = process.env.SUPER_ADMIN_PASSWORD;
    if (!email || !password || password.length < 12) throw new Error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (at least 12 characters)');
    await pool.query("INSERT INTO app_users(id,email,password_hash,role,profile) VALUES($1,$2,$3,'super-admin',$4) ON CONFLICT DO NOTHING", [randomUUID(), email.toLowerCase(), await hashPassword(password), JSON.stringify({ name: 'Super Administrator', avatar: '' })]);
    console.log('Super Admin bootstrap completed; existing accounts were preserved');
  } else throw new Error('Use migrate or seed');
} finally { await pool.end(); }
