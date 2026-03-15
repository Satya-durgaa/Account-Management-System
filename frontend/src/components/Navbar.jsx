import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Wallet, LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <Link to="/dashboard" className="nav-brand">
                <Wallet className="icon" style={{ color: 'var(--primary-color)' }} size={28} />
                <span>Nova Pay</span>
            </Link>

            <div className="nav-links">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/send-money">Send Money</Link>
                <Link to="/statement">Statement</Link>

                <div className="nav-user">
                    <User size={18} style={{ color: 'var(--primary-color)' }} />
                    <span style={{ fontWeight: 600 }}>{user.name}</span>
                    <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Logout">
                        <LogOut size={18} style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }} />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
