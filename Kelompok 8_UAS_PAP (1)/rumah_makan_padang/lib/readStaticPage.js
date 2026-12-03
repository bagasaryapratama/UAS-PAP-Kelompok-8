import fs from 'node:fs';
import path from 'node:path';

export function readStaticPage(fileName) {
  const filePath = path.join(process.cwd(), 'source-pages', fileName);
  const html = fs.readFileSync(filePath, 'utf8');
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

  if (!bodyMatch) {
    throw new Error(`Bagian body tidak ditemukan pada ${fileName}`);
  }

  return bodyMatch[1]
    .replaceAll('href="index.html#', 'href="/#')
    .replaceAll('href="pesan.html#', 'href="/pesan#')
    .replaceAll('href="contact.html#', 'href="/contact#')
    .replaceAll('href="index.html"', 'href="/"')
    .replaceAll('href="pesan.html"', 'href="/pesan"')
    .replaceAll('href="contact.html"', 'href="/contact"')
    .replaceAll('action="contact.html"', 'action="/contact"')
    .replaceAll('src="assets/', 'src="/assets/');
}
