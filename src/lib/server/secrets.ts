import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { assert } from './http';
export const secretFields = ['smsApiKey', 'smtpPassword', 'razorpayKeySecret'];

export const managedLoginRoles = ['admin', 'teacher', 'accountant', 'librarian', 'student', 'parent'];

function adminKey() {
  const value = process.env.ADMIN_CREDENTIAL_KEY || '';
  assert(/^[a-f0-9]{64}$/i.test(value), 503, 'Password viewing is not configured. Set ADMIN_CREDENTIAL_KEY on the server before creating or resetting portal passwords.');
  return Buffer.from(value, 'hex');
}

export function sealAdminPassword(id: string, password: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', adminKey(), iv);
  cipher.setAAD(Buffer.from(id));
  const data = Buffer.concat([cipher.update(password, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64');
}

export function openAdminPassword(id: string, sealed: string) {
  const data = Buffer.from(sealed, 'base64');
  const cipher = createDecipheriv('aes-256-gcm', adminKey(), data.subarray(0, 12));
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString('utf8');
}
function key() { const value = process.env.SETTINGS_ENCRYPTION_KEY || ''; assert(/^[a-f0-9]{64}$/i.test(value), 503, 'Server encryption key is not configured'); return Buffer.from(value, 'hex'); }
export function encryptSecret(value: string) { const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', key(), iv); const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]); return `enc:${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${encrypted.toString('hex')}`; }
export function decryptSecret(value: string) { const [, iv, tag, content] = value.split(':'); const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'hex')); decipher.setAuthTag(Buffer.from(tag, 'hex')); return Buffer.concat([decipher.update(Buffer.from(content, 'hex')), decipher.final()]).toString('utf8'); }
