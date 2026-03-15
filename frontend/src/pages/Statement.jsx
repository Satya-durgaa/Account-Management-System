import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity } from 'lucide-react';

const Statement = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStatement = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/account/statement');
                setTransactions(data);
            } catch (err) {
                setError('Failed to load statement');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStatement();
    }, []);

    const formatDate = (dateString) => {
        const options = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    if (loading) return <div className="loader" style={{ marginTop: '20vh' }}></div>;

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '0.75rem', borderRadius: '0.75rem' }}>
                    <Activity size={28} color="var(--success)" />
                </div>
                <div>
                    <h1 style={{ marginBottom: '0.25rem' }}>Account Statement</h1>
                    <p>View your transaction history and activity.</p>
                </div>
            </div>

            {error ? (
                <div className="error-msg">{error}</div>
            ) : transactions.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
                    <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)' }}>No transactions found.</p>
                </div>
            ) : (
                <div className="table-container card" style={{ padding: '0', overflow: 'hidden' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Amount</th>
                                <th>From</th>
                                <th>To</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(txn => (
                                <tr key={txn.id}>
                                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(txn.date)}</td>
                                    <td>
                                        <span className={txn.type === 'Credit' ? 'credit-text' : 'debit-text'}>
                                            {txn.type}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>₹{Number(txn.amount).toLocaleString('en-IN')}</td>
                                    <td>{txn.from}</td>
                                    <td>{txn.to}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Statement;
