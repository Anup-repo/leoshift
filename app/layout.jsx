import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';

export const metadata = {
  title: 'LeoShift | India\'s Premium Packers & Movers',
  description: 'Top-rated packing and moving services in Odisha, Bhubaneswar, and Kolkata. Safe, fast, and 100% insured relocations.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
