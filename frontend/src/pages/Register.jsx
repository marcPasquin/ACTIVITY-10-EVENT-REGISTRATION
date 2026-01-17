import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'attendee' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            await axios.post('http://localhost:3000/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role
            });
            alert('Registration Successful! Please Login.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Error registering user');
        }
    };

    const EyeIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#948979]">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );

    const EyeOffIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#948979]">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
        </svg>
    );

    return (
        <div className="max-w-md mx-auto mt-10 p-8 bg-[#393E46] rounded-lg shadow-lg border border-[#222831]">
            <h2 className="text-2xl font-bold mb-6 text-center text-[#DFD0B8]">Create Account</h2>

            {error && (
                <div className="bg-[#222831] text-red-400 p-3 rounded mb-4 text-sm border border-red-900">
                    Error: {error}
                </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Full Name</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        name="name"
                        type="text"
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Email Address</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        name="email"
                        type="email"
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Password (Min 8 chars)</label>
                    <div className="relative">
                        <input
                            className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none pr-10"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            onChange={handleChange}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer hover:bg-transparent"
                        >
                            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Confirm Password</label>
                    <div className="relative">
                        <input
                            className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none pr-10"
                            name="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">I want to register as:</label>
                    <select
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        name="role"
                        onChange={handleChange}
                    >
                        <option value="attendee">Attendee (Buy Tickets)</option>
                        <option value="organizer">Organizer (Create Events)</option>
                    </select>
                </div>

                <button className="w-full bg-[#DFD0B8] text-[#222831] font-bold py-2.5 rounded hover:bg-[#948979] hover:text-[#DFD0B8] transition duration-200 mt-2">
                    Register
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#948979]">
                Already have an account? <a href="/login" className="text-[#DFD0B8] font-semibold hover:underline">Login here</a>
            </p>
        </div>
    );
};

export default Register;