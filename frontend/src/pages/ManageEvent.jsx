import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const ManageEvent = () => {
    const { id } = useParams();
    const [attendees, setAttendees] = useState([]);
    const [eventInfo, setEventInfo] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [announcement, setAnnouncement] = useState({ subject: '', message: '' });
    const [sending, setSending] = useState(false);

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const eventRes = await axios.get(`http://localhost:3000/events/${id}`);
            setEventInfo(eventRes.data);

            const ticketRes = await axios.get(`http://localhost:3000/tickets/event/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAttendees(ticketRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const downloadCSV = () => {
        if (attendees.length === 0) {
            alert("No attendees to export.");
            return;
        }
        const headers = ["Name,Email,Ticket ID,Status,Scanned Time"];
        const rows = attendees.map(ticket =>
            `"${ticket.attendeeName}","${ticket.attendeeEmail}","${ticket.ticketId}","${ticket.isScanned ? 'CHECKED IN' : 'PENDING'}","${ticket.scannedAt ? new Date(ticket.scannedAt).toLocaleString() : ''}"`
        );
        const csvContent = [headers, ...rows].join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${eventInfo.title}_Attendees.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleAnnouncement = async (e) => {
        e.preventDefault();
        if (!window.confirm("Are you sure you want to email ALL attendees?")) return;

        setSending(true);
        try {
            await axios.post(`http://localhost:3000/events/${id}/announce`, announcement, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Announcement Sent Successfully!");
            setAnnouncement({ subject: '', message: '' });
        } catch (err) {
            alert(err.response?.data?.message || "Failed to send announcement");
        } finally {
            setSending(false);
        }
    };

    const filteredAttendees = attendees.filter(ticket => {
        const term = searchTerm.toLowerCase();
        const statusText = ticket.isScanned ? "checked in" : "pending";
        const timeText = ticket.scannedAt ? new Date(ticket.scannedAt).toLocaleString().toLowerCase() : "";

        return (
            ticket.attendeeName.toLowerCase().includes(term) ||
            ticket.attendeeEmail.toLowerCase().includes(term) ||
            ticket.ticketId.toLowerCase().includes(term) ||
            statusText.includes(term) ||
            timeText.includes(term)
        );
    });

    if (!eventInfo) return <div className="p-10 text-center text-[#948979]">Loading Event Data...</div>;

    const isPast = new Date(eventInfo.date) < new Date();
    const isArchived = eventInfo.isDeleted;
    const isLocked = isPast || isArchived;

    return (
        <div className="max-w-6xl mx-auto mt-6">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <Link to="/organizer" className="text-sm text-[#948979] hover:text-[#DFD0B8]">Back to Dashboard</Link>
                    <h1 className="text-3xl font-bold text-[#DFD0B8] mt-2 flex items-center gap-2">
                        {eventInfo.title}
                        {isArchived && <span className="text-xs bg-[#222831] text-red-400 border border-red-900 px-2 py-1 rounded uppercase">Archived</span>}
                        {isPast && !isArchived && <span className="text-xs bg-[#222831] text-gray-400 border border-gray-600 px-2 py-1 rounded uppercase">Past Event</span>}
                    </h1>
                    <p className="text-[#948979]">{new Date(eventInfo.date).toLocaleString()} | {eventInfo.location}</p>
                </div>
                <div className="text-right bg-[#393E46] p-4 rounded shadow border border-[#222831]">
                    <p className="text-sm text-[#948979] uppercase tracking-wide">Total Registered</p>
                    <p className="text-3xl font-bold text-[#DFD0B8]">{attendees.length}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <div className="lg:col-span-2 bg-[#393E46] rounded-lg shadow-sm border border-[#222831] overflow-hidden">
                    <div className="p-4 border-b border-[#222831] bg-[#222831] flex flex-col sm:flex-row justify-between items-center gap-4">
                        <h3 className="font-bold text-[#DFD0B8]">Attendee List</h3>
                        <div className="flex gap-3 w-full sm:w-auto">
                            <input
                                type="text"
                                placeholder="Search..."
                                className="border border-[#393E46] bg-[#393E46] text-[#DFD0B8] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#948979] w-full sm:w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button onClick={downloadCSV} className="bg-[#948979] text-[#222831] px-4 py-2 rounded hover:bg-[#DFD0B8] text-sm font-medium transition">
                                Export CSV
                            </button>
                        </div>
                    </div>

                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#222831] text-[#948979] text-xs uppercase tracking-wider font-semibold">
                                <th className="p-4 border-b border-[#393E46]">Name</th>
                                <th className="p-4 border-b border-[#393E46]">Email</th>
                                <th className="p-4 border-b border-[#393E46]">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAttendees.length === 0 ? (
                                <tr><td colSpan="3" className="p-8 text-center text-[#948979]">No attendees found.</td></tr>
                            ) : (
                                filteredAttendees.map(ticket => (
                                    <tr key={ticket._id} className="hover:bg-[#222831] border-b border-[#222831] last:border-0 transition-colors">
                                        <td className="p-4 font-medium text-[#DFD0B8]">{ticket.attendeeName}</td>
                                        <td className="p-4 text-[#948979]">{ticket.attendeeEmail}</td>
                                        <td className="p-4">
                                            {ticket.isScanned ? (
                                                <span className="bg-[#222831] text-[#948979] border border-[#948979] px-2 py-1 rounded text-xs font-semibold uppercase">Checked In</span>
                                            ) : (
                                                <span className="bg-[#222831] text-[#DFD0B8] border border-[#DFD0B8] px-2 py-1 rounded text-xs font-semibold uppercase">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className={`p-6 rounded-lg shadow border h-fit transition ${isLocked ? 'bg-[#222831] border-gray-700 opacity-60 cursor-not-allowed' : 'bg-[#393E46] border-[#222831]'
                    }`}>
                    <h3 className="text-xl font-bold text-[#DFD0B8] mb-4 border-b border-[#222831] pb-2">Send Announcement</h3>

                    {isLocked ? (
                        <p className="text-sm text-red-400 font-bold mb-4">
                            {isArchived ? "Event is archived." : "Event has ended."} Messaging disabled.
                        </p>
                    ) : (
                        <p className="text-sm text-[#948979] mb-4">Send an email update to all {attendees.length} registered attendees.</p>
                    )}

                    <form onSubmit={handleAnnouncement}>
                        <div className="mb-4">
                            <label className="text-xs text-[#948979] uppercase font-bold">Subject</label>
                            <input
                                className="w-full bg-[#222831] border border-[#222831] text-[#DFD0B8] p-2 rounded mt-1 focus:outline-none focus:border-[#948979] disabled:bg-[#1a1e24]"
                                placeholder={isLocked ? "Disabled" : "e.g. Change of Venue"}
                                value={announcement.subject}
                                onChange={e => setAnnouncement({ ...announcement, subject: e.target.value })}
                                required
                                disabled={isLocked}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="text-xs text-[#948979] uppercase font-bold">Message</label>
                            <textarea
                                className="w-full bg-[#222831] border border-[#222831] text-[#DFD0B8] p-2 rounded mt-1 focus:outline-none focus:border-[#948979] h-32 disabled:bg-[#1a1e24]"
                                placeholder={isLocked ? "Disabled" : "Write your update here..."}
                                value={announcement.message}
                                onChange={e => setAnnouncement({ ...announcement, message: e.target.value })}
                                required
                                disabled={isLocked}
                            />
                        </div>
                        <button
                            disabled={sending || attendees.length === 0 || isLocked}
                            className={`w-full py-2 rounded font-bold transition ${sending || attendees.length === 0 || isLocked
                                ? 'bg-[#222831] text-gray-500 cursor-not-allowed border border-gray-700'
                                : 'bg-[#948979] text-[#222831] hover:bg-[#DFD0B8]'
                                }`}
                        >
                            {sending ? 'Sending...' : 'Send'}
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default ManageEvent;