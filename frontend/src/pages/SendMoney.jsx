import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Users, CheckCircle } from 'lucide-react';

const SendMoney = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/account/users');
                setUsers(data);
            } catch (err) {
                console.error('Failed to fetch users', err);
            }
        };
        fetchUsers();
    }, []);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await axios.post('http://localhost:5000/api/account/transfer', {
                receiverId: selectedUser,
                amount: Number(amount)
            });
            setSuccess(true);
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Transfer failed');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="auth-container" style={{ textAlign: 'center', paddingTop: '10vh' }}>
                <CheckCircle size={64} color="var(--success)" style={{ marginBottom: '1rem' }} />
                <h2 style={{ color: 'var(--success)' }}>Transfer Successful!</h2>
                <p>₹{amount} has been sent successfully.</p>
                <p style={{ fontSize: '0.875rem', marginTop: '1rem', color: 'var(--text-secondary)' }}>Redirecting to dashboard...</p>
            </div>
        );
    }

    return (
        <div className="auth-container" style={{ maxWidth: '500px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Send Money</h1>
                <p>Transfer funds securely to other users.</p>
            </div>

            <div className="card">
                {error && <div className="error-msg">{error}</div>}
                <form onSubmit={handleTransfer}>
                    <div className="input-group">
                        <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={16} /> Select Recipient
                        </label>
                        <select
                            className="input-field"
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            required
                        >
                            <option value="" disabled>Choose a user</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Amount (₹)</label>
                        <input
                            type="number"
                            className="input-field"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            min="1"
                            placeholder="e.g. 500"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading || !selectedUser || !amount}>
                        {loading ? 'Processing...' : (
                            <>Confirm Transfer <ArrowRight size={18} /></>
                        )}
                    </button>

                    <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => navigate('/dashboard')} disabled={loading}>
                        Cancel
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SendMoney;
