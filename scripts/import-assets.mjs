// Importação única das referências fornecidas. Nunca altera os originais.
import { copyFile, mkdir, readdir, access } from 'node:fs/promises';
import path from 'node:path';
const source = 'system-design/refs/images';
const entries = [
  ['imovel 1', 'apartamento-cambui-174m2', 'WhatsApp Image 2026-09-16 at 10.01.26 (18).jpeg'],
  ['imovel 2', 'apartamento-cambui-70m2', 'WhatsApp Image 2026-09-16 at 10.02.37 (5).jpeg'],
  ['imovel 3', 'casa-sainte-helene-sousas', 'WhatsApp Image 2026-09-16 at 10.04.55.jpeg'],
];
for (const [folder, slug, cover] of entries) {
  const target = path.join('content/imoveis', slug);
  try { await access(target); throw new Error(`Destino já existe: ${target}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  await mkdir(path.join(target, 'fotos'), { recursive: true });
  await copyFile(path.join(source, folder, 'descricao.txt'), path.join(target, 'descricao.txt'));
  const photos = (await readdir(path.join(source, folder))).filter(f => /\.jpe?g$/i.test(f));
  photos.sort((a, b) => a === cover ? -1 : b === cover ? 1 : a.localeCompare(b, 'pt-BR', { numeric: true }));
  for (const [i, photo] of photos.entries()) {
    await copyFile(path.join(source, folder, photo), path.join(target, 'fotos', `foto-${String(i + 1).padStart(2, '0')}.jpg`));
  }
  console.log(`${slug}: ${photos.length} fotos e descrição importadas.`);
}
await mkdir('site/assets/images', { recursive: true });
for (const name of ['natalia-hero.png', 'natalia-editorial-pb.png', 'emine-logo-claro.png', 'favicon.png']) {
  await copyFile(path.join(source, name), path.join('site/assets/images', name));
}
