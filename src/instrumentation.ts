export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { ensureDemoLogins } = await import('./lib/server/demo-accounts');
  await ensureDemoLogins();
}
