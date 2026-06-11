import { NavLink } from 'react-router-dom';
import { FaHome, FaUsers, FaBook, FaExchangeAlt, FaMoneyBill } from 'react-icons/fa';
import './Sidebar.css';

export default function Sidebar() {
  const menuItems = [
    { icon: <FaHome />, label: 'Dashboard', path: '/dashboard' },
    { icon: <FaUsers />, label: 'Siswa', path: '/siswa' },
    { icon: <FaBook />, label: 'Buku', path: '/buku' },
    { icon: <FaExchangeAlt />, label: 'Peminjaman', path: '/peminjaman' },
    { icon: <FaMoneyBill />, label: 'Denda', path: '/denda' },
  ];

  return (
    <div className="sidebar">
      <div className="logo">📚 E-Lib</div>
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
