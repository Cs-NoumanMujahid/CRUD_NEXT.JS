'use client';

import React, { useState, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Box,
    CircularProgress,
    IconButton,
    Button,
    Alert,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// API response data type
interface User {
    _id: string;
    name: string;
    email: string;
    age: number;
}

// Utility function to safely get error messages
function getErrorMessage(err: unknown, fallback = 'An error occurred') {
    return err instanceof Error ? err.message : fallback;
}

export default function UserTable() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mounted, setMounted] = useState(false);

    // Edit Modal State
    const [openEdit, setOpenEdit] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [editError, setEditError] = useState('');
    const [editLoading, setEditLoading] = useState(false);

    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    router.push('/login');
                    return;
                }

                const res = await fetch('/api/users', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                const data = await res.json();

                if (res.status === 401) {
                    localStorage.removeItem('token');
                    router.push('/login');
                    return;
                }

                if (!res.ok) {
                    throw new Error(data.message || 'Failed to fetch users');
                }

                if (data.success && data.data) {
                    setUsers(data.data);
                } else {
                    throw new Error('Unexpected response format');
                }
            } catch (err: unknown) {
                setError(getErrorMessage(err, 'An error occurred fetching users'));
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [router]);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/users/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setUsers(users.filter(u => u._id !== id));
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to delete user');
            }
        } catch (err: unknown) {
            alert(getErrorMessage(err, 'An error occurred while deleting the user'));
        }
    };

    const handleEditClick = (user: User) => {
        setEditingUser(user);
        setEditError('');
        setOpenEdit(true);
    };

    const handleCloseEdit = () => {
        setOpenEdit(false);
        setEditingUser(null);
        setEditError('');
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        setEditLoading(true);
        setEditError('');

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/users/${editingUser._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: editingUser.name,
                    email: editingUser.email,
                    age: editingUser.age,
                })
            });

            const data = await res.json();

            if (res.ok) {
                setUsers(users.map(u => u._id === editingUser._id ? data.data : u));
                handleCloseEdit();
            } else {
                setEditError(data.message || 'Failed to update user');
            }
        } catch (err: unknown) {
            setEditError(getErrorMessage(err, 'An error occurred while updating the user'));
        } finally {
            setEditLoading(false);
        }
    };

    if (!mounted) return null;

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ mt: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h5" fontWeight="bold">
                    User Management
                </Typography>
                <Button component={Link} href="/register" variant="contained" color="primary">
                    Add User
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
                <Table sx={{ minWidth: 650 }} aria-label="user table">
                    <TableHead sx={{ backgroundColor: 'primary.main' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Age</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map(user => (
                            <TableRow
                                key={user._id}
                                sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { backgroundColor: 'action.hover' } }}
                            >
                                <TableCell component="th" scope="row">{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.age}</TableCell>
                                <TableCell align="right">
                                    <IconButton color="primary" aria-label="edit" size="small" sx={{ mr: 1 }} onClick={() => handleEditClick(user)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" aria-label="delete" size="small" onClick={() => handleDelete(user._id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {users.length === 0 && !error && (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                    No users found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Edit User Dialog */}
            <Dialog open={openEdit} onClose={handleCloseEdit} fullWidth maxWidth="sm">
                <DialogTitle>Edit User</DialogTitle>
                <form onSubmit={handleEditSubmit}>
                    <DialogContent dividers>
                        {editError && <Alert severity="error" sx={{ mb: 2 }}>{editError}</Alert>}
                        <TextField
                            margin="dense"
                            label="Name"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={editingUser?.name || ''}
                            onChange={e => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                            required
                        />
                        <TextField
                            margin="dense"
                            label="Email"
                            type="email"
                            fullWidth
                            variant="outlined"
                            value={editingUser?.email || ''}
                            onChange={e => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : null)}
                            required
                            sx={{ mt: 2 }}
                        />
                        <TextField
                            margin="dense"
                            label="Age"
                            type="number"
                            fullWidth
                            variant="outlined"
                            value={editingUser?.age || ''}
                            onChange={e => setEditingUser(prev => prev ? { ...prev, age: parseInt(e.target.value, 10) || 0 } : null)}
                            required
                            sx={{ mt: 2 }}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseEdit} color="inherit">Cancel</Button>
                        <Button type="submit" variant="contained" color="primary" disabled={editLoading}>
                            {editLoading ? <CircularProgress size={24} color="inherit" /> : 'Save Changes'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
    );
}