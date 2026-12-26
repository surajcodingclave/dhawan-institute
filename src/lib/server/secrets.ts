import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { assert } from './http';
export const secretFields = ['smsApiKey', 'smtpPassword', 'razorpayKeySecret'];
function key() { const value = process.env.SETTINGS_ENCRYPTION_KEY || ''; assert(/^[a-f0-9]{64}$/i.test(value), 503, 'Server encryption key is not configured'); return Buffer.from(value, 'hex'); }
export function encryptSecret(value: string) { const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', key(), iv); const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]); return `enc:${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${encrypted.toString('hex')}`; }
export function decryptSecret(value: string) { const [, iv, tag, content] = value.split(':'); const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'hex')); decipher.setAuthTag(Buffer.from(tag, 'hex')); return Buffer.concat([decipher.update(Buffer.from(content, 'hex')), decipher.final()]).toString('utf8'); }
