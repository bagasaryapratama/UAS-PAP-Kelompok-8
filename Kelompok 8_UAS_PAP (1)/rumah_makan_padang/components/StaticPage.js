import { readStaticPage } from '../lib/readStaticPage';

export default function StaticPage({ fileName }) {
  const html = readStaticPage(fileName);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
