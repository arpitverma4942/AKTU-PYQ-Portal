import { createHash, randomBytes } from 'node:crypto';

export const randomToken = () => randomBytes(32).toString('hex');
export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex');
