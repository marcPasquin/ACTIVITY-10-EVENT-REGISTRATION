import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const EventsList = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true); // Added loading state
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = () => {
        axios.get('http://localhost:3000/events')
            .then(res => {
                setEvents(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleRegister = async (eventId) => {
        if (!token) {
            alert("Please login to register for events.");
            navigate('/login');
            return;
        }

        if (!window.confirm("Do you want to register for this event?")) return;

        try {
            await axios.post('http://localhost:3000/tickets/register',
                { eventId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Registration Successful! Check 'My Tickets'.");
            fetchEvents();
        } catch (err) {
            alert(err.response?.data?.message || "Registration Failed");
        }
    };

    if (loading) return <div className="text-center mt-10 text-[#948979]">Loading events...</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-center text-[#DFD0B8]">Upcoming Events</h2>

            {/* NEW: Friendly Empty State */}
            {events.length === 0 ? (
                <div className="text-center py-20 bg-[#393E46] rounded-lg border border-dashed border-[#222831]">
                    <h3 className="text-xl text-[#DFD0B8] font-bold">No Upcoming Events</h3>
                    <p className="text-[#948979] mt-2">Check back later for new announcements!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map(event => (
                        <div key={event._id} className="bg-[#393E46] rounded-lg shadow-md hover:shadow-xl transition overflow-hidden border border-[#222831] flex flex-col">

                            {event.image ? (
                                <img src={`http://localhost:3000/uploads/${event.image}`} alt={event.title} className="w-full h-48 object-cover" />
                            ) : (
                                <div className="w-full h-48 bg-[#222831] flex items-center justify-center text-[#948979]">No Image</div>
                            )}

                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="text-xl font-bold text-[#DFD0B8] mb-2">{event.title}</h3>
                                <p className="text-[#948979] text-sm mb-4">Date: {new Date(event.date).toLocaleString()}</p>

                                <div className="flex justify-between items-center text-sm text-[#DFD0B8] mb-6">
                                    <span>Loc: {event.location}</span>
                                    <span className={`font-semibold ${event.registeredCount >= event.capacity ? 'text-red-400' : 'text-[#DFD0B8]'}`}>
                                        Slots: {event.registeredCount} / {event.capacity}
                                    </span>
                                </div>

                                <button
                                    onClick={() => handleRegister(event._id)}
                                    disabled={event.registeredCount >= event.capacity}
                                    className={`mt-auto w-full py-2 rounded-md font-semibold transition ${event.registeredCount >= event.capacity
                                            ? 'bg-[#222831] text-[#948979] cursor-not-allowed'
                                            : 'bg-[#948979] text-[#222831] hover:bg-[#DFD0B8]'
                                        }`}
                                >
                                    {event.registeredCount >= event.capacity ? 'Sold Out' : 'Register Now'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EventsList;