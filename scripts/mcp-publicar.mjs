// Servidor MCP local para publicar o site Headless sem digitar comandos.
// Expõe apenas comandos seguros (test, build:wix, wix release, inspeção de dist)
// e exige chave de API no header x-mcp-api-key. Escuta só em 127.0.0.1.
import { createServer } from 'node:http';
import { readFile, readdir, writeFile, access } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

const root = fileURLToPath(new URL('../', import.meta.url));
const distRoot = path.join(root, 'dist');
const keyFile = path.join(root, '.mcp-publicar.env');
const port = Number(process.env.MCP_PUBLICAR_PORT || 8899);

function parseEnvFile(raw) {
  return raw.split(/\r?\n/).reduce((values, line) => {
    const match = line.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*["']?(.*?)["']?$/);
    if (match) values[match[1]] = match[2];
    return values;
  }, {});
}

async function loadApiKey() {
  if (process.env.MCP_PUBLICAR_KEY) return process.env.MCP_PUBLICAR_KEY;
  const existing = parseEnvFile(await readFile(keyFile, 'utf8').catch(() => ''));
  if (existing.MCP_PUBLICAR_KEY) return existing.MCP_PUBLICAR_KEY;
  const generated = randomBytes(24).toString('base64url');
  await writeFile(keyFile, `MCP_PUBLICAR_KEY=${generated}\n`);
  return generated;
}

function runCommand(command, args, { timeoutMs = 120000 } = {}) {
  return new Promise((resolve, reject) => {
    const executable = process.platform === 'win32' ? `${command}.cmd` : command;
    const child = spawn(executable, args, { cwd: root, windowsHide: true });
    let output = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('error', reject);
    child.on('close', code => {
      clearTimeout(timer);
      const tail = output.trim().slice(-4000);
      resolve({ code, tail });
    });
  });
}

const tail = (text) => text.trim().slice(-4000);

function pagePathFor(slug) {
  if (!slug || slug.length > 120 || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) return null;
  return path.join(distRoot, 'imoveis', slug, 'index.html');
}

async function distPages() {
  const entries = await readdir(path.join(distRoot, 'imoveis')).catch(() => []);
  const pages = [];
  for (const entry of entries) {
    if (entry === '.' || entry === '..') continue;
    const indexPath = path.join(distRoot, 'imoveis', entry, 'index.html');
    if (await access(indexPath).then(() => true).catch(() => false)) pages.push(entry);
  }
  return pages.sort();
}

export const helpers = { parseEnvFile, pagePathFor, runCommand, tail };

export function createPublicarServer() {
  const server = new McpServer({ name: 'publicar-site-natalia', version: '1.0.0' });

  server.tool('ping', 'Confere se o servidor de publicacao esta no ar.', {}, async () =>
    ({ content: [{ type: 'text', text: JSON.stringify({ ok: true, repo: 'natalya-clarity-guide' }) }] }));

  server.tool('site_url', 'Retorna a URL canonica/publicada do site.', {}, async () => {
    const site = JSON.parse(await readFile(path.join(root, 'content', 'site.json'), 'utf8'));
    return { content: [{ type: 'text', text: JSON.stringify({ url: site.url || '' }) }] };
  });

  server.tool('test_site', 'Executa npm test (validacoes do projeto).', {}, async () => {
    const result = await runCommand('npm', ['test'], { timeoutMs: 180000 });
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });

  server.tool('build_site_wix', 'Executa npm run build:wix: le o Wix CMS e gera o site estatico em dist/.', {}, async () => {
    const result = await runCommand('npm', ['run', 'build:wix'], { timeoutMs: 300000 });
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });

  server.tool('list_dist_pages', 'Lista os slugs de imoveis presentes no dist/ gerado.', {}, async () =>
    ({ content: [{ type: 'text', text: JSON.stringify(await distPages()) }] }));

  server.tool('check_dist_page',
    'Verifica se a pagina do imovel existe no dist/ gerado e se contem um texto (ex.: o preco "R$ 450.000").',
    { slug: z.string().describe('Slug exato do imovel, ex.: apartamento-cambui-70m2'), text: z.string().describe('Texto a procurar na pagina, ex.: 450.000') },
    async ({ slug, text }) => {
      const file = pagePathFor(slug);
      if (!file) return { content: [{ type: 'text', text: JSON.stringify({ page: false, found: false, error: 'slug invalido' }) }] };
      const html = await readFile(file, 'utf8').catch(() => null);
      if (html == null) return { content: [{ type: 'text', text: JSON.stringify({ page: false, found: false, slug }) }] };
      const needle = String(text || '').toLowerCase();
      const index = html.toLowerCase().indexOf(needle);
      const snippet = index >= 0 ? html.slice(Math.max(0, index - 60), index + needle.length + 90) : '';
      return { content: [{ type: 'text', text: JSON.stringify({ page: true, found: index >= 0, snippet }) }] };
    });

  server.tool('release_wix', 'Publica o dist/ gerado no ar via npx wix release.', {}, async () => {
    const result = await runCommand('npx', ['wix', 'release'], { timeoutMs: 300000 });
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });

  return server;
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return undefined;
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return undefined;
  try { return JSON.parse(raw); } catch { return undefined; }
}

export function createPublicarHttpServer(apiKey) {
  const transports = new Map();

  return createServer(async (request, response) => {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Headers', 'content-type, x-mcp-api-key, mcp-session-id, mcp-protocol-version');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    response.setHeader('Access-Control-Expose-Headers', 'mcp-session-id');
    if (request.method === 'OPTIONS') { response.writeHead(204); response.end(); return; }
    if (request.headers['x-mcp-api-key'] !== apiKey) {
      response.writeHead(401, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'chave invalida' }));
      return;
    }

    const sessionId = request.headers['mcp-session-id'];
    let transport;

    if (typeof sessionId === 'string' && transports.has(sessionId)) {
      transport = transports.get(sessionId);
      await transport.handleRequest(request, response);
      return;
    }

    if (request.method === 'POST') {
      const body = await readJsonBody(request);
      if (!isInitializeRequest(body)) {
        response.writeHead(400, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Bad Request: aguardava uma requisicao de inicializacao' }, id: null }));
        return;
      }
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (newSessionId) => { transports.set(newSessionId, transport); },
      });
      transport.onclose = () => {
        if (transport.sessionId) transports.delete(transport.sessionId);
      };
      const server = createPublicarServer();
      await server.connect(transport);
      await transport.handleRequest(request, response, body);
      return;
    }

    response.writeHead(400, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Bad Request: sessao MCP ausente' }, id: null }));
  });
}

async function main() {
  const apiKey = await loadApiKey();

  createPublicarHttpServer(apiKey).listen(port, '127.0.0.1', () => {
    console.log(`Servidor MCP local em http://127.0.0.1:${port}`);
    console.log('Conecte no ChatGPT como servidor MCP coerente com estas ferramentas.');
    console.log('Chave de API (header x-mcp-api-key):', apiKey);
    console.log('Para expor ao ChatGPT: cloudflared tunnel --url http://127.0.0.1:' + port);
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch(error => {
    console.error('Falha ao iniciar o servidor:', error);
    process.exit(1);
  });
}