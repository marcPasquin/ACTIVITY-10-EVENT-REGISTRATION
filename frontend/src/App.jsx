import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import EventsList from './pages/EventsList';
import OrganizerDashboard from './pages/OrganizerDashboard';
import ManageEvent from './pages/ManageEvent';
import EditEvent from './pages/EditEvent';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import Scanner from './pages/Scanner';
import Login from './pages/Login';
import Register from './pages/Register';
import MyTickets from './pages/MyTickets';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#222831] font-sans text-[#DFD0B8]">
        <Navbar />

        <div className="container mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<EventsList />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/profile" element={<Profile />} />
            <Route path="/my-tickets" element={<MyTickets />} />

            <Route path="/organizer" element={<OrganizerDashboard />} />
            <Route path="/organizer/event/:id" element={<ManageEvent />} />
            <Route path="/organizer/edit/:id" element={<EditEvent />} />
            <Route path="/scanner" element={<Scanner />} />

            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;