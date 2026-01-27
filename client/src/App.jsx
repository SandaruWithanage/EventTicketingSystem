import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AnimatePresence } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Share2, User, LogOut, Ticket, Settings, Shield } from 'lucide-react';

// Components & Pages
import Login from './pages/Login';
import Register from './pages/Register';
import OrganizerDashboard from './pages/OrganizerDashboard';
import EventList from './components/EventList';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';
import TicketView from './pages/TicketView';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import PageTransition from './components/PageTransition';

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <Share2 className="text-indigo-600" /> StarEvents
        </Link>
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              <Link to="/profile" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors flex items-center gap-1">
                <User size={18} /> {user.name}
              </Link>
              {user.role === 'ORGANIZER' && (
                <Link to="/organizer" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors flex items-center gap-1">
                  <Settings size={18} /> Dashboard
                </Link>
              )}
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="text-purple-600 hover:text-purple-800 font-bold flex items-center gap-1">
                  <Shield size={18} /> Admin
                </Link>
              )}
              <Link to="/my-bookings" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors flex items-center gap-1">
                <Ticket size={18} /> My Bookings
              </Link>
              <button
                onClick={logout}
                className="text-red-500 hover:text-red-700 font-medium transition-colors flex items-center gap-1"
              >
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <div className="space-x-4">
              <Link to="/login" className="px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors font-medium">Login</Link>
              <Link to="/register" className="px-5 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-full shadow-lg hover:shadow-xl transition-all font-medium">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div className="container mx-auto p-8">
      <div className="text-center mb-16 mt-8">
        <h1 className="text-6xl font-extrabold mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent tracking-tight">
          Live the Moment.
        </h1>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto font-light">
          Discover the most anticipated concerts, conferences, and events happening around you. Your next memory starts here.
        </p>
      </div>
      <EventList />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/organizer" element={<PageTransition><OrganizerDashboard /></PageTransition>} />
        <Route path="/events/:id" element={<PageTransition><EventDetails /></PageTransition>} />
        <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
        <Route path="/checkout/:bookingId" element={<PageTransition><Checkout /></PageTransition>} />
        <Route path="/tickets/:bookingId" element={<PageTransition><TicketView /></PageTransition>} />
        <Route path="/my-bookings" element={<PageTransition><MyBookings /></PageTransition>} />
        <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
          <Navbar />
          <div className="flex-grow">
            <AnimatedRoutes />
          </div>
          <footer className="bg-white border-t border-slate-200 p-8 text-center text-slate-500 text-sm">
            <p className="font-medium">StarEvents Pvt Ltd</p>
            <p className="mt-2 text-xs opacity-60">&copy; 2026 All rights reserved.</p>
          </footer>
          <ToastContainer position="bottom-right" theme="colored" />
        </div>
      </Router>
    </AuthProvider>
  );
}
