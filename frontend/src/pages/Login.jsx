import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:3000/auth/login', { email, password });

            localStorage.setItem('token', res.data.access_token);
            localStorage.setItem('role', res.data.role);

            alert('Login Successful!');

            if (res.data.role === 'admin' || res.data.role === 'organizer') {
                navigate('/organizer');
            } else {
                navigate('/');
            }
            window.location.reload();
        } catch (err) {
            alert(err.response?.data?.message || 'Invalid Credentials');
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
            <h2 className="text-2xl font-bold mb-6 text-center text-[#DFD0B8]">Welcome Back</h2>
            <form onSubmit={handleLogin} className="space-y-4">

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Email Address</label>
                    <input
                        className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none"
                        onChange={e => setEmail(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#948979] mb-1">Password</label>
                    <div className="relative">
                        <input
                            className="w-full border border-[#222831] bg-[#222831] text-[#DFD0B8] p-2.5 rounded focus:ring-2 focus:ring-[#948979] outline-none pr-10"
                            type={showPassword ? "text" : "password"}
                            onChange={e => setPassword(e.target.value)}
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

                <button className="w-full bg-[#DFD0B8] text-[#222831] font-bold py-2.5 rounded hover:bg-[#948979] hover:text-[#DFD0B8] transition duration-200 mt-2">
                    Login
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-[#948979]">
                Don't have an account? <a href="/register" className="text-[#DFD0B8] font-semibold hover:underline">Register here</a>
            </p>
        </div>
    );
};

export default Login;