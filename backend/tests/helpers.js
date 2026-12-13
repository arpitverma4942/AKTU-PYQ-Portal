import dns from 'node:dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
} catch (e) {
  // Ignore fallback error
}

export async function csrf(server) {
  const response = await fetch(`http://localhost:${server.address().port}/api/health`);
  const cookie = response.headers.get('set-cookie').split(';')[0];
  return { cookie, 'x-xsrf-token': cookie.split('=')[1] };
}
