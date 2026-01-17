import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:3000/stats/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(res.data);
        } catch (err) {
            console.error("Failed to load stats", err);
        }
    };

    // CSV Report
    const downloadReport = () => {
        if (!stats || !stats.recentActivity) return;

        const headers = ["Event,Attendee,Date,Status,Revenue"];
        const rows = stats.recentActivity.map(ticket =>
            `"${ticket.eventName}","${ticket.attendeeName}","${new Date(ticket.createdAt).toLocaleDateString()}","${ticket.status}","500"`
        );

        const summary = [
            `"TOTAL USERS: ${stats.totalUsers}"`,
            `"TOTAL EVENTS: ${stats.totalEvents}"`,
            `"TICKETS SOLD: ${stats.totalTickets}"`,
            `"ESTIMATED REVENUE: PHP ${stats.estimatedRevenue}"`,
            ""
        ];

        const csvContent = [...summary, headers, ...rows].join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `Festivo_Admin_Report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (!stats) return <div className="p-10 text-center text-[#948979]">Loading Dashboard...</div>;

    return (
        <div className="max-w-6xl mx-auto mt-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-[#DFD0B8]">System Overview</h2>
                <button
                    onClick={downloadReport}
                    className="bg-[#DFD0B8] text-[#222831] px-4 py-2 rounded font-bold hover:bg-[#948979] transition shadow-md"
                >
                    Download Report
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

                <div className="bg-[#393E46] p-6 rounded-lg shadow border-l-4 border-[#948979]">
                    <p className="text-[#DFD0B8] text-sm uppercase font-bold">Total Users</p>
                    <p className="text-3xl font-bold text-[#DFD0B8]">{stats.totalUsers}</p>
                </div>

                <div className="bg-[#393E46] p-6 rounded-lg shadow border-l-4 border-[#DFD0B8]">
                    <p className="text-[#DFD0B8] text-sm uppercase font-bold">Total Events</p>
                    <p className="text-3xl font-bold text-[#DFD0B8]">{stats.totalEvents}</p>
                </div>

                <div className="bg-[#393E46] p-6 rounded-lg shadow border-l-4 border-[#222831]">
                    <p className="text-[#DFD0B8] text-sm uppercase font-bold">Tickets Sold</p>
                    <p className="text-3xl font-bold text-[#DFD0B8]">{stats.totalTickets}</p>
                </div>

                <div className="bg-[#393E46] p-6 rounded-lg shadow border-l-4 border-[#948979]">
                    <p className="text-[#DFD0B8] text-sm uppercase font-bold">Est. Revenue</p>
                    <p className="text-3xl font-bold text-[#DFD0B8]">PHP {stats.estimatedRevenue.toLocaleString()}</p>
                </div>

            </div>

            <div className="bg-[#393E46] rounded-lg shadow overflow-hidden border border-[#222831]">
                <div className="p-4 border-b border-[#222831] bg-[#222831]">
                    <h3 className="font-bold text-[#DFD0B8]">Recent Ticket Sales</h3>
                </div>
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-xs text-[#DFD0B8] uppercase bg-[#222831]">
                            <th className="p-4">Event</th>
                            <th className="p-4">Attendee</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.recentActivity.map(ticket => (
                            <tr key={ticket._id} className="border-b border-[#222831] last:border-0 hover:bg-[#222831]">
                                <td className="p-4 font-medium text-[#DFD0B8]">{ticket.eventName}</td>
                                <td className="p-4 text-[#DFD0B8]">{ticket.attendeeName}</td>
                                <td className="p-4 text-[#DFD0B8] text-sm">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${ticket.status === 'cancelled' ? 'bg-[#222831] text-red-400 border border-red-900' : 'bg-[#222831] text-[#DFD0B8] border border-[#948979]'
                                        }`}>
                                        {ticket.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDashboard;