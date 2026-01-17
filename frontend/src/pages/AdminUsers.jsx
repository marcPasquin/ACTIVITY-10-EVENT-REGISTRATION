import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const token = localStorage.getItem('token');
    const myRole = localStorage.getItem('role');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:3000/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (err) {
            alert("Access Denied: You must be an Admin.");
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;

        try {
            await axios.patch(`http://localhost:3000/users/${userId}/role`,
                { role: newRole },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Role Updated Successfully");
            fetchUsers();
        } catch (err) {
            alert("Failed to update role");
        }
    };

    const handleStatusChange = async (userId, currentStatus, userRole) => {
        if (userRole === 'admin') {
            alert("You cannot deactivate another Administrator.");
            return;
        }

        const action = currentStatus ? "Deactivate" : "Activate";
        if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

        try {
            await axios.patch(`http://localhost:3000/users/${userId}/status`,
                { isActive: !currentStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert(`User ${action}d Successfully`);
            fetchUsers();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update status");
        }
    };

    return (
        <div className="max-w-6xl mx-auto mt-10">
            <h2 className="text-3xl font-bold mb-6 text-[#DFD0B8] border-b border-[#393E46] pb-2">User Management</h2>

            <div className="bg-[#393E46] rounded-lg shadow overflow-hidden border border-[#222831]">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[#222831] text-[#948979] text-sm uppercase">
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} className="border-b border-[#222831] hover:bg-[#222831]">
                                <td className="p-4 font-medium text-[#DFD0B8]">
                                    {user.email} <br />
                                    <span className="text-xs text-[#948979]">{user.name}</span>
                                </td>

                                {/* ROLE SELECTOR */}
                                <td className="p-4">
                                    <select
                                        className="border border-[#222831] bg-[#222831] text-[#DFD0B8] rounded p-1 text-sm focus:outline-none focus:border-[#948979]"
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                        enabled={user.role === 'admin'}
                                    >
                                        <option value="attendee">Attendee</option>
                                        <option value="organizer">Organizer</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </td>

                                {/* STATUS BADGE */}
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                                ${user.isActive
                                            ? 'bg-[#222831] text-[#948979] border border-[#948979]'
                                            : 'bg-[#222831] text-red-400 border border-red-900'}`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>

                                {/* ACTIVATE / DEACTIVATE */}
                                <td className="p-4">
                                    {user.role !== 'admin' && (
                                        <button
                                            onClick={() => handleStatusChange(user._id, user.isActive, user.role)}
                                            className={`px-3 py-1 rounded text-xs font-bold transition border ${user.isActive
                                                ? 'bg-transparent text-red-400 border-red-900 hover:bg-red-900 hover:text-[#DFD0B8]'
                                                : 'bg-transparent text-[#948979] border-[#948979] hover:bg-[#948979] hover:text-[#222831]'
                                                }`}
                                        >
                                            {user.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                    )}
                                    {user.role === 'admin' && (
                                        <span className="text-xs text-[#948979] italic">Admin Protected</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;