import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/CartContext';

export const metadata: Metadata = {
  title: 'Luvko — Artisanal Cafe & Kitchen',
  description:
    'Small-batch espresso, laminated French butter pastries, and chef-plated bistro plates prepared fresh to order.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Lato:wght@400;700&family=Spline+Sans+Mono:wght@500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-forest-ground text-on-forest-ground font-body antialiased min-h-screen">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
