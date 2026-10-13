import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { helpers, createPublicarServer, createPublicarHttpServer } from './mcp-publicar.mjs';

test('pagePathFor aceita apenas slugs validos e evita path traversal', () => {
  const root = path.resolve('dist');
  assert.equal(helpers.pagePathFor('apartamento-cambui-70m2'), path.join(root, 'imoveis', 'apartamento-cambui-70m2', 'index.html'));
  assert.equal(helpers.pagePathFor('../../etc/passwd'), null);
  assert.equal(helpers.pagePathFor('slug com acento'), null);
  assert.equal(helpers.pagePathFor('a'.repeat(500)), null);
});

test('parseEnvFile le apenas linhas chave=valor', () => {
  const values = helpers.parseEnvFile('A=1\nB="dois"\ncomentario\nC=3\n  D = 4\nE="com espaco"\n');
  assert.deepEqual(values, { A: '1', B: 'dois', C: '3', D: '4', E: 'com espaco' });
});

test('servidor MCP expoe as ferramentas de publicacao e responde ping', async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createPublicarServer();
  const client = new Client({ name: 'teste', version: '1.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  const { tools } = await client.listTools();
  const names = tools.map(tool => tool.name).sort();
  assert.deepEqual(names, ['build_site_wix', 'check_dist_page', 'list_dist_pages', 'ping', 'release_wix', 'site_url', 'test_site']);

  const pong = await client.callTool({ name: 'ping', arguments: {} });
  assert.match(pong.content[0].text, /natalya-clarity-guide/);

  await client.close();
  await server.close();
});

test('endpoint HTTP exige a chave e completa o handshake MCP', async () => {
  const httpServer = createPublicarHttpServer('chave-teste');
  await new Promise(resolve => httpServer.listen(0, '127.0.0.1', resolve));
  const { port } = httpServer.address();
  const base = `http://127.0.0.1:${port}`;
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'x-mcp-api-key': 'chave-teste' };

  try {
    const semChave = await fetch(base, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.equal(semChave.status, 401);

    const init = await fetch(base, {
      method: 'POST',
      headers,
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'teste', version: '1.0.0' } } }),
    });
    assert.equal(init.status, 200);
    const sessionId = init.headers.get('mcp-session-id');
    assert.ok(sessionId, 'a inicializacao deve devolver um mcp-session-id');
    await init.text();

    await fetch(base, {
      method: 'POST',
      headers: { ...headers, 'mcp-session-id': sessionId },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    });

    const ping = await fetch(base, {
      method: 'POST',
      headers: { ...headers, 'mcp-session-id': sessionId },
      body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'ping', arguments: {} } }),
    });
    assert.equal(ping.status, 200);
    assert.match(await ping.text(), /natalya-clarity-guide/);
  } finally {
    httpServer.closeAllConnections?.();
    await new Promise(resolve => httpServer.close(resolve));
  }
});