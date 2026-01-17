import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditEvent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ title: '', date: '', location: '', capacity: '' });
    const [currentImage, setCurrentImage] = useState('');
    const [file, setFile] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchEvent();
    }, []);

    const fetchEvent = async () => {
        try {
            const res = await axios.get(`http://localhost:3000/events/${id}`);
            const formattedDate = new Date(res.data.date).toISOString().slice(0, 16);

            setFormData({
                title: res.data.title,
                date: formattedDate,
                location: res.data.location,
                capacity: res.data.capacity
            });
            setCurrentImage(res.data.image);
        } catch (err) {
            alert("Failed to load event");
            console.error(err);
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

        if (file) {
            data.append('image', file);
        }

        try {
            await axios.patch(`http://localhost:3000/events/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            alert('Event Updated Successfully!');
            navigate('/organizer');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Error updating event');
        }
    };

    return (
        <div className="max-w-2xl mx-auto mt-10 bg-[#393E46] p-8 rounded-lg shadow-lg border border-[#222831]">
            <div className="flex justify-between items-center mb-6 border-b border-[#222831] pb-4">
                <h2 className="text-2xl font-bold text-[#DFD0B8]">Edit Event</h2>
                <Link to="/organizer" className="text-[#948979] hover:text-[#DFD0B8]">Cancel</Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm text-[#948979] mb-1">Event Title</label>
                    <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full" name="title" value={formData.title} onChange={handleChange} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-[#948979] mb-1">Date & Time</label>
                        <input
                            className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full"
                            type="datetime-local"
                            name="date"
                            min={new Date().toISOString().slice(0, 16)} // PREVENTS PAST DATES
                            value={formData.date}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-[#948979] mb-1">Capacity</label>
                        <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full" type="number" name="capacity" value={formData.capacity} onChange={handleChange} required />
                    </div>
                </div>

                <div>
                    <label className="block text-sm text-[#948979] mb-1">Location</label>
                    <input className="border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2 rounded w-full" name="location" value={formData.location} onChange={handleChange} required />
                </div>

                <div>
                    <label className="block text-sm text-[#948979] mb-1">Event Image</label>

                    {currentImage && !file && (
                        <div className="mb-2">
                            <p className="text-xs text-[#948979] mb-1">Current Image:</p>
                            <img src={`http://localhost:3000/uploads/${currentImage}`} alt="Current" className="h-20 rounded border border-[#222831]" />
                        </div>
                    )}

                    <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-[#948979] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#948979] file:text-[#222831] hover:file:bg-[#DFD0B8]" />
                    <p className="text-xs text-[#948979] mt-1">Leave blank to keep current image.</p>
                </div>

                <button className="w-full bg-[#948979] text-[#222831] py-3 rounded hover:bg-[#DFD0B8] font-bold">
                    Save Changes
                </button>
            </form>
        </div>
    );
};

export default EditEvent;