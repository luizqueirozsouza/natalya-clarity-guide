import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { helpers, createPublicarServer } from './mcp-publicar.mjs';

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