import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children, withMobileBarSpace = false }) {
  return (
    <div
      className={`flex min-h-screen flex-col bg-paper text-ink ${
        withMobileBarSpace ? 'pb-24 lg:pb-0' : ''
      }`}
    >
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
