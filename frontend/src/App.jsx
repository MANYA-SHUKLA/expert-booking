import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ExpertListing from './pages/ExpertListing';
import ExpertDetail from './pages/ExpertDetail';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ExpertListing />} />
        <Route path="/expert/:id" element={<ExpertDetail />} />
        <Route path="/expert/:id/book" element={<Booking />} />
        <Route path="/my-bookings" element={<MyBookings />} />
      </Routes>
    </Layout>
  );
}
