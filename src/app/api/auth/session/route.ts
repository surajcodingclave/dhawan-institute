import { endpoint } from '@/lib/server/http';
import { currentUser } from '@/lib/server/auth';
export async function GET() { return endpoint(async () => ({ user: await currentUser() })); }
