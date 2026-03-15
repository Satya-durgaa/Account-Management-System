import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Activity, Wallet } from 'lucide-react';

const Dashboard = () => {
    const { user, updateBalance } = useContext(AuthContext);
    const [balance, setBalance] = useState(user?.balance || 0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/account/balance');
                setBalance(data.balance);
                updateBalance(data.balance);
            } catch (error) {
                console.error('Failed to fetch balance', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBalance();
    }, []);

    if (loading) return <div className="loader" style={{ marginTop: '20vh' }}></div>;

    return (
        <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Welcome, {user.name}</h1>
            <p style={{ marginBottom: '2rem' }}>Here is your account overview.</p>

            <div className="card stat-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
                <div>
                    <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                        <Wallet size={20} /> Current Balance
                    </div>
                    <div className="stat-value">₹{Number(balance).toLocaleString('en-IN')}</div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Link to="/send-money" className="btn btn-primary">
                        Send Money <ArrowRight size={18} />
                    </Link>
                    <Link to="/statement" className="btn btn-secondary">
                        View Statement <Activity size={18} />
                    </Link>
                </div>
            </div>

            <h3>Quick Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                <Link to="/send-money" className="card" style={{ textDecoration: 'none', color: 'inherit', display: 'block', transition: 'transform 0.2s' }}>
                    <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                        <ArrowRight size={24} color="var(--primary-color)" />
                    </div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Transfer Funds</h3>
                    <p style={{ fontSize: '0.875rem' }}>Instantly send money to any registered Nova Pay user.</p>
                </Link>

                <Link to="/statement" className="card" style={{ textDecoration: 'none', color: 'inherit', display: 'block', transition: 'transform 0.2s' }}>
                    <div style={{ background: 'rgba(34, 197, 94, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                        <Activity size={24} color="var(--success)" />
                    </div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Account Statement</h3>
                    <p style={{ fontSize: '0.875rem' }}>View your detailed transaction history and color-coded records.</p>
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;
