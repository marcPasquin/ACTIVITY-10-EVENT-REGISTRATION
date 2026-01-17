import React, { useState } from 'react';
import { useZxing } from 'react-zxing';
import axios from 'axios';

const Scanner = () => {
    const [scanResult, setScanResult] = useState(null);
    const token = localStorage.getItem('token');

    const { ref } = useZxing({
        onDecodeResult: (result) => {
            handleScan(result.getText());
        },
        paused: scanResult !== null,
    });

    const handleScan = async (decodedText) => {
        if (scanResult) return;

        try {
            const res = await axios.post('http://localhost:3000/tickets/scan',
                { qrCode: decodedText },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setScanResult({ success: true, message: res.data.message, attendee: res.data.attendee });
        } catch (err) {
            setScanResult({
                success: false,
                message: err.response?.data?.message || 'Scan Failed'
            });
        }
    };

    const resetScanner = () => {
        setScanResult(null);
    };

    return (
        <div className="text-center max-w-lg mx-auto mt-10">
            <h2 className="text-2xl font-bold mb-6 text-[#DFD0B8]">Entrance Scanner</h2>

            {!scanResult ? (
                <div className="relative w-full overflow-hidden bg-black rounded-lg shadow-lg border border-[#222831]">
                    <video ref={ref} className="w-full h-auto" />
                    <div className="absolute bottom-0 w-full bg-[#222831] bg-opacity-80 text-[#DFD0B8] py-2">
                        Scanning for QR Codes...
                    </div>
                </div>
            ) : (
                <div className={`mt-6 p-8 rounded-lg shadow-lg transition-all transform scale-105 ${scanResult.success ? 'bg-[#393E46] text-[#DFD0B8] border-2 border-[#948979]' : 'bg-[#222831] text-red-400 border-2 border-red-900'
                    }`}>

                    <h3 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
                        {scanResult.success ? 'Access Granted' : 'Access Denied'}
                    </h3>

                    {!scanResult.success && (
                        <p className="text-lg font-medium">{scanResult.message}</p>
                    )}

                    {scanResult.attendee && (
                        <p className="text-xl mt-4">
                            Welcome, <span className="font-bold">{scanResult.attendee}</span>
                        </p>
                    )}

                    <button
                        onClick={resetScanner}
                        className="mt-6 bg-[#DFD0B8] text-[#222831] px-6 py-3 rounded-lg hover:bg-[#948979] font-bold shadow-md transition"
                    >
                        Scan Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Scanner;