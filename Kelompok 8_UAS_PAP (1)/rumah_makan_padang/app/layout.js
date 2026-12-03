import Script from 'next/script';
import './globals.css';
import CartShell from '../components/CartShell';

export const metadata = {
  title: 'Rumah Makan Karunia Jaya',
  description: 'Aneka nasi Padang, lauk pilihan, dan paket nasi box Rumah Makan Karunia Jaya.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        {children}
        <CartShell />
        <Script src="/menu-defaults.js" strategy="beforeInteractive" />
        <Script src="/site.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
