import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const OrganizerDashboard = () => {
    const [formData, setFormData] = useState({ title: '', date: '', location: '', capacity: 100 });
    const [file, setFile] = useState(null);
    const [myEvents, setMyEvents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('upcoming');

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    useEffect(() => {
        fetchMyEvents();
    }, []);

    const fetchMyEvents = async () => {
        try {
            const res = await axios.get('http://localhost:3000/events/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyEvents(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to archive this event?")) return;

        try {
            await axios.delete(`http://localhost:3000/events/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Event moved to archive.");
            fetchMyEvents();
        } catch (err) {
            alert("Failed to archive event");
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('title', formData.title);
        data.append('date', formData.date);
        data.append('location', formData.location);
        data.append('capacity', formData.capacity);
        if (file) data.append('image', file);

        try {
            await axios.post('http://localhost:3000/events', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            alert('Event Created Successfully!');
            setFormData({ title: '', date: '', location: '', capacity: 100 });
            setFile(null);
            fetchMyEvents();
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating event');
        }
    };

    // --- UPDATED FILTER LOGIC ---
    const now = new Date();
    const filteredEvents = myEvents.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Upcoming: Must be in the future AND NOT deleted
    const upcomingEvents = filteredEvents.filter(event =>
        new Date(event.date) >= now && !event.isDeleted
    );

    // Archive: Must be (in the past) OR (deleted)
    const pastEvents = filteredEvents.filter(event =>
        new Date(event.date) < now || event.isDeleted
    );

    const displayEvents = activeTab === 'upcoming' ? upcomingEvents : pastEvents;
    // ----------------------------

    const EventCard = ({ event, isArchive }) => {
        // Visual distinction for Deleted vs Just Past
        const isDeleted = event.isDeleted;

        return (
            <div key={event._id} className={`p-5 rounded-lg shadow border-l-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 transition hover:bg-[#32373e] ${isArchive ? 'bg-[#222831] border-gray-600 opacity-80' : 'bg-[#393E46] border-[#948979]'
                }`}>
                <div className="flex gap-4">
                    {event.image && (
                        <img src={`http://localhost:3000/uploads/${event.image}`} alt="thumb" className="w-16 h-16 object-cover rounded border border-[#222831]" />
                    )}
                    <div>
                        <h3 className={`text-xl font-bold ${isArchive ? 'text-gray-500' : 'text-[#DFD0B8]'}`}>
                            {event.title} {isDeleted && <span className="text-xs text-red-400 border border-red-900 px-2 py-0.5 rounded ml-2 uppercase">Archived</span>}
                        </h3>
                        <p className="text-sm text-[#948979]">{new Date(event.date).toLocaleDateString()} - {event.location}</p>
                        <p className="text-sm mt-1 text-[#DFD0B8]">
                            Registered: <span className="font-bold text-[#948979]">{event.registeredCount}</span> / {event.capacity}
                        </p>
                    </div>
                </div>

                <div className="flex gap-2">
                    {/* Only show Edit if it's NOT archived */}
                    {!isArchive && (
                        <button
                            onClick={() => navigate(`/organizer/edit/${event._id}`)}
                            className="bg-[#948979] text-[#222831] px-3 py-2 rounded hover:bg-[#DFD0B8] transition text-sm font-bold"
                        >
                            Edit
                        </button>
                    )}

                    <button
                        onClick={() => navigate(`/organizer/event/${event._id}`)}
                        className="bg-[#222831] text-[#DFD0B8] px-3 py-2 rounded hover:bg-[#948979] hover:text-[#222831] transition text-sm border border-[#948979]"
                    >
                        {isArchive ? 'View Report' : 'Manage'}
                    </button>

                    {/* Show Remove button only if NOT already deleted */}
                    {!isDeleted && (
                        <button
                            onClick={() => handleDelete(event._id)}
                            className="bg-red-900 text-[#DFD0B8] px-3 py-2 rounded hover:bg-red-800 transition text-sm"
                        >
                            Archive
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* LEFT: Create Form */}
            <div className="md:col-span-1 bg-[#393E46] p-6 rounded-lg shadow-lg h-fit border border-[#222831]">
                <h2 className="text-xl font-bold mb-4 text-[#DFD0B8] border-b border-[#222831] pb-2">Create New Event</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full focus:ring-1 focus:ring-[#948979]" name="title" placeholder="Event Title" value={formData.title} onChange={handleChange} required />

                    <input
                        className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full focus:ring-1 focus:ring-[#948979]"
                        type="datetime-local"
                        name="date"
                        min={new Date().toISOString().slice(0, 16)}
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />

                    <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full focus:ring-1 focus:ring-[#948979]" type="number" name="capacity" placeholder="Capacity" value={formData.capacity} onChange={handleChange} required />
                    <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full focus:ring-1 focus:ring-[#948979]" name="location" placeholder="Location" value={formData.location} onChange={handleChange} required />
                    <div>
                        <label className="text-xs text-[#948979]">Event Image</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-[#948979] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#948979] file:text-[#222831] hover:file:bg-[#DFD0B8]" />
                    </div>
                    <button className="w-full bg-[#948979] text-[#222831] py-2 rounded hover:bg-[#DFD0B8] font-bold shadow-md transition">Create Event</button>
                </form>
            </div>

            {/* RIGHT: Event List */}
            <div className="md:col-span-2">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-[#DFD0B8]">
                            {role === 'admin' ? 'All System Events' : 'My Events Dashboard'}
                        </h2>
                        <p className="text-sm text-[#948979]">Manage events and attendees.</p>
                    </div>
                    <input
                        type="text"
                        placeholder="Search events..."
                        className="border border-[#222831] bg-[#393E46] text-[#DFD0B8] p-2 rounded w-64 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#948979]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* --- TABS --- */}
                <div className="flex border-b border-[#222831] mb-6">
                    <button
                        className={`pb-2 px-4 font-bold text-sm transition uppercase tracking-wide ${activeTab === 'upcoming'
                                ? 'text-[#948979] border-b-2 border-[#948979]'
                                : 'text-gray-500 hover:text-[#DFD0B8]'
                            }`}
                        onClick={() => setActiveTab('upcoming')}
                    >
                        Upcoming Events ({upcomingEvents.length})
                    </button>
                    <button
                        className={`pb-2 px-4 font-bold text-sm transition uppercase tracking-wide ${activeTab === 'archive'
                                ? 'text-[#948979] border-b-2 border-[#948979]'
                                : 'text-gray-500 hover:text-[#DFD0B8]'
                            }`}
                        onClick={() => setActiveTab('archive')}
                    >
                        Archive ({pastEvents.length})
                    </button>
                </div>

                {/* --- LIST --- */}
                <div className="grid gap-4">
                    {displayEvents.length === 0 ? (
                        <div className="text-center py-10 border border-dashed border-[#222831] rounded-lg">
                            <p className="text-[#948979] italic">
                                {activeTab === 'upcoming' ? "No upcoming events scheduled." : "No events in archive."}
                            </p>
                        </div>
                    ) : (
                        displayEvents.map(event => (
                            <EventCard
                                key={event._id}
                                event={event}
                                isArchive={activeTab === 'archive'}
                            />
                        ))
                    )}
                </div>

            </div>

        </div>
    );
};

export default OrganizerDashboard;