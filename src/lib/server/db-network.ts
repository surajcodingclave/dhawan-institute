import { setDefaultResultOrder } from 'node:dns';
import { setDefaultAutoSelectFamily } from 'node:net';

export function configureDatabaseNetwork() {
  if (process.env.DB_IPV4_FIRST === 'true') {
    setDefaultResultOrder('ipv4first');
    setDefaultAutoSelectFamily(false);
  }
}
