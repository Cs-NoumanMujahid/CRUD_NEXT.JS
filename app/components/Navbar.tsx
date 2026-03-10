'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Navbar() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        // Check auth status on mount and when token changes
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        router.push('/login');
    };

    return (
        <nav className="bg-gray-800 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="text-xl font-bold tracking-wider">
                    ViewUsers App
                </Link>
                <div className="flex space-x-4 items-center">
                    {isAuthenticated ? (
                        <button
                            onClick={handleLogout}
                            className="bg-red-600 hover:bg-red-700 px-4 py-1 rounded transition-colors"
                        >
                            Logout
                        </button>
                    ) : (
                        <>
                            <Link href="/login" className="hover:text-gray-300 transition-colors">
                                Login
                            </Link>
                            <Link href="/register" className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded transition-colors">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
