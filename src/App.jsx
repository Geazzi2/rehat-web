import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import TrackerPage from './pages/TrackerPage.jsx';
import WebProjectPage from './pages/WebProjectPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout>
            <HomePage />
          </Layout>
        }
      />
      <Route
        path="/checkout"
        element={
          <Layout withMobileBarSpace>
            <CheckoutPage />
          </Layout>
        }
      />
      <Route
        path="/tracker"
        element={
          <Layout>
            <TrackerPage />
          </Layout>
        }
      />
      <Route
        path="/admin"
        element={
          <Layout>
            <AdminPage />
          </Layout>
        }
      />
      <Route path="/p/:slug" element={<WebProjectPage />} />
    </Routes>
  );
}
