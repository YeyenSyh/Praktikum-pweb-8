import { useState } from 'react';
import { FaBell, FaUser, FaSignOutAlt, FaCog } from 'react-icons/fa';
import './Navbar.css';

export default function Navbar({ user, onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
    setShowDropdown(false);
  };

  return (
    <div className="navbar">
      <div style={{ flex: 1 }}></div>
      <div className="nav-right">
        <div className="notification">
          <FaBell size={20} style={{ color: '#334155', cursor: 'pointer' }} />
          <div className="badge">3</div>
        </div>
        
        <div className="profile-menu">
          <FaUser 
            className="avatar" 
            onClick={() => setShowDropdown(!showDropdown)}
          />
          
          {showDropdown && (
            <div className="dropdown">
              <div className="dropdown-header">
                {user?.nama || 'User'}
              </div>
              <button>
                <FaCog size={16} /> Settings
              </button>
              <button className="logout" onClick={handleLogout}>
                <FaSignOutAlt size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
