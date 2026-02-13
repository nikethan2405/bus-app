import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bus Booking - Book Bus Tickets Online',
  description: 'Book bus tickets online with real-time seat availability, instant confirmation, and best prices.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
