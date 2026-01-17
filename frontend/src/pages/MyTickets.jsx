import React, { useEffect, useState } from 'react';
import axios from 'axios';
import QRCode from 'react-qr-code';

const MyTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [filter, setFilter] = useState('all');
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = () => {
        if (!token) return;
        axios.get('http://localhost:3000/tickets/mine', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setTickets(res.data))
            .catch(err => console.error(err));
    };

    const handleCancel = async (ticketId) => {
        if (!window.confirm("Are you sure you want to cancel this registration?")) return;

        try {
            await axios.patch(`http://localhost:3000/tickets/${ticketId}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Registration Cancelled.");
            setSelectedTicket(null);
            fetchTickets();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to cancel ticket");
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        if (filter === 'all') return true;
        if (filter === 'cancelled') return ticket.status === 'cancelled';
        if (filter === 'used') return ticket.isScanned;
        if (filter === 'valid') return ticket.status === 'valid' && !ticket.isScanned;
        return true;
    });

    const getStatusBadge = (ticket) => {
        if (ticket.status === 'cancelled') return <span className="px-3 py-1 rounded text-xs font-bold bg-[#222831] text-red-400 uppercase border border-red-900">Cancelled</span>;
        if (ticket.isScanned) return <span className="px-3 py-1 rounded text-xs font-bold bg-[#222831] text-[#948979] uppercase border border-[#948979]">Checked In</span>;
        return <span className="px-3 py-1 rounded text-xs font-bold bg-[#222831] text-[#DFD0B8] uppercase border border-[#DFD0B8]">Valid</span>;
    };

    if (!token) return <div className="text-center mt-10 text-[#948979]">Please log in to view tickets.</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b border-[#393E46] pb-4">
                <h2 className="text-2xl font-bold text-[#DFD0B8]">My Tickets</h2>

                <div className="flex space-x-2 mt-4 md:mt-0">
                    {['all', 'valid', 'used', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition capitalize ${filter === status
                                ? 'bg-[#948979] text-[#222831] shadow-sm'
                                : 'bg-[#393E46] text-[#948979] border border-[#222831] hover:bg-[#222831]'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {filteredTickets.length === 0 ? (
                <div className="text-center py-16 bg-[#393E46] rounded-lg border border-dashed border-[#222831]">
                    <p className="text-[#948979]">No tickets found in this category.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {filteredTickets.map(ticket => {
                        const isCancelled = ticket.status === 'cancelled';
                        return (
                            <div
                                key={ticket._id}
                                className={`border border-[#222831] rounded-lg shadow-sm flex flex-col md:flex-row overflow-hidden transition ${isCancelled ? 'bg-[#222831] opacity-75' : 'bg-[#393E46] hover:shadow-md'
                                    }`}
                            >

                                <div className="p-6 flex-1 flex flex-col justify-center border-b md:border-b-0 md:border-r border-dashed border-[#222831] relative">
                                    <div className={`absolute top-0 left-0 bottom-0 w-1 ${isCancelled ? 'bg-red-900' : 'bg-[#948979]'}`}></div>
                                    <h3 className={`text-xl font-bold mb-1 ${isCancelled ? 'text-gray-500 line-through' : 'text-[#DFD0B8]'}`}>
                                        {ticket.eventName}
                                    </h3>
                                    <p className="text-sm text-[#DFD0B8] mb-4">Attendee: {ticket.attendeeName}</p>
                                    <div className="mt-auto">
                                        {getStatusBadge(ticket)}
                                    </div>
                                </div>

                                <div
                                    className={`p-6 flex flex-col items-center justify-center min-w-[200px] transition ${isCancelled ? 'cursor-not-allowed bg-[#222831]' : 'cursor-pointer hover:bg-[#222831] bg-[#393E46]'
                                        }`}
                                    onClick={() => !isCancelled && setSelectedTicket(ticket)}
                                >
                                    {isCancelled ? (
                                        <div className="text-gray-500 text-center">
                                            <span className="block text-2xl mb-1 font-bold">X</span>
                                            <p className="text-xs font-bold uppercase tracking-wider">Void</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="bg-white p-2 shadow-sm rounded pointer-events-none border border-gray-200">
                                                <QRCode value={ticket.ticketId} size={90} />
                                            </div>
                                            <p className="text-xs text-[#DFD0B8] mt-3 font-semibold uppercase tracking-wide">Click to Enlarge</p>
                                        </>
                                    )}
                                </div>

                            </div>
                        );
                    })}
                </div>
            )}

            {selectedTicket && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-[#393E46] rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">

                        <div className="bg-[#222831] p-4 text-[#DFD0B8] text-center relative border-b border-[#948979]">
                            <h3 className="text-lg font-bold">Digital Ticket</h3>
                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="absolute top-4 right-4 text-[#948979] hover:text-[#DFD0B8] font-bold"
                            >
                                X
                            </button>
                        </div>

                        <div className="p-8 flex flex-col items-center">
                            <h2 className="text-2xl font-bold text-[#DFD0B8] text-center mb-2">{selectedTicket.eventName}</h2>
                            <p className="text-sm text-[#948979] mb-6 uppercase tracking-wide font-semibold">Scan at entrance</p>

                            <div className="bg-white p-4 shadow-lg border rounded-lg mb-6">
                                <QRCode value={selectedTicket.ticketId} size={240} />
                            </div>

                            <div className="w-full bg-[#222831] rounded-lg p-5 text-sm space-y-3 border border-[#948979]">
                                <div className="flex justify-between border-b border-[#393E46] pb-2">
                                    <span className="text-[#948979] font-medium">Attendee</span>
                                    <span className="font-bold text-[#DFD0B8]">{selectedTicket.attendeeName}</span>
                                </div>
                                <div className="flex justify-between border-b border-[#393E46] pb-2 pt-1">
                                    <span className="text-[#948979] font-medium">Ticket ID</span>
                                    <span className="font-mono font-bold text-[#DFD0B8]">{selectedTicket.ticketId.slice(0, 8)}...</span>
                                </div>
                                <div className="flex justify-between pt-1">
                                    <span className="text-[#948979] font-medium">Status</span>
                                    <span className={`font-bold uppercase ${selectedTicket.isScanned ? 'text-[#948979]' : 'text-[#DFD0B8]'}`}>
                                        {selectedTicket.isScanned ? 'Checked In' : 'Valid'}
                                    </span>
                                </div>
                            </div>

                            {!selectedTicket.isScanned && (
                                <button
                                    onClick={() => handleCancel(selectedTicket.ticketId)}
                                    className="mt-6 w-full text-red-400 border border-red-900 bg-[#222831] py-3 rounded-lg hover:bg-red-900 hover:text-[#DFD0B8] font-bold transition uppercase tracking-wide text-xs"
                                >
                                    Cancel Registration
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default MyTickets;