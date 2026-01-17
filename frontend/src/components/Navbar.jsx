import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const role = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
        window.location.reload();
    };

    const linkStyle = (path) =>
        location.pathname === path
            ? "text-[#DFD0B8] font-bold border-b-2 border-[#948979] pb-1"
            : "text-[#948979] hover:text-[#DFD0B8] transition";

    return (
        <nav className="bg-[#393E46] shadow-md p-4 mb-6 border-b border-[#222831]">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-xl font-bold text-[#DFD0B8] tracking-wider">Eventzzz</Link>

                <div className="flex space-x-6 items-center">
                    <Link to="/" className={linkStyle('/')}>Events</Link>

                    {role && (
                        <>
                            <Link to="/my-tickets" className={linkStyle('/my-tickets')}>My Tickets</Link>
                            <Link to="/profile" className={linkStyle('/profile')}>Profile</Link>
                        </>
                    )}

                    {role === 'organizer' && (
                        <>
                            <Link to="/organizer" className={linkStyle('/organizer')}>Dashboard</Link>
                            <Link to="/scanner" className={linkStyle('/scanner')}>Scanner</Link>
                        </>
                    )}

                    {role === 'admin' && (
                        <>
                            <Link to="/admin/dashboard" className={linkStyle('/admin/dashboard')}>Dashboard</Link>
                            <Link to="/admin/users" className={linkStyle('/admin/users')}>Users</Link>
                        </>
                    )}

                    {!role ? (
                        <Link to="/login" className="bg-[#DFD0B8] text-[#222831] px-4 py-2 rounded hover:text-[#DFD0B8] hover:bg-[#948979] transition font-bold">
                            Login
                        </Link>
                    ) : (
                        <button onClick={handleLogout} className="text-[#DFD0B8] hover:text-[#DFD0B8] font-medium border border-[#948979] px-3 py-1 rounded hover:bg-[#948979] hover:text-[#222831] transition">
                            Logout
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;