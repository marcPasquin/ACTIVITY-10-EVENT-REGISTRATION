import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = () => {
    const [user, setUser] = useState({ name: '', email: '' });
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await axios.get('http://localhost:3000/users/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        const payload = { name: user.name };
        if (password) payload.password = password;

        try {
            await axios.patch('http://localhost:3000/users/profile', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile Updated Successfully');
            setPassword('');
        } catch (err) {
            alert('Failed to update profile');
        }
    };

    if (loading) return <div className="p-10 text-center text-[#948979]">Loading...</div>;

    return (
        <div className="max-w-md mx-auto mt-10 bg-[#393E46] p-8 rounded-lg shadow-lg border border-[#222831]">
            <h2 className="text-2xl font-bold mb-6 text-[#DFD0B8] border-b border-[#222831] pb-2">Profile Settings</h2>

            <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-[#DFD0B8] mb-1">Email Address (Read Only)</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] p-2.5 rounded text-[#948979] cursor-not-allowed"
                        value={user.email}
                        readOnly
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#DFD0B8] mb-1">Full Name</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        value={user.name}
                        onChange={(e) => setUser({ ...user, name: e.target.value })}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#DFD0B8] mb-1">New Password (Optional)</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        type="password"
                        placeholder="Leave blank to keep current"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button className="w-full bg-[#DFD0B8] text-[#222831] font-bold py-2.5 rounded hover:bg-[#948979] transition duration-200 mt-4">
                    Save Changes
                </button>
            </form>
        </div>
    );
};

export default Profile;