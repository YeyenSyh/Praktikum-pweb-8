import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import './Layout.css';

export default function Layout({ children, onLogout, user }) {
  return (
    <div className="layout">
      <Sidebar />
      <div className="layout-main">
        <Navbar user={user} onLogout={onLogout} />
        <div className="layout-content">
          {children}
        </div>
      </div>
    </div>
  );
}
