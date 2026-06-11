import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBook, FaUsers, FaCartPlus, FaCheckCircle } from 'react-icons/fa';
import './dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalBuku: 0,
    totalSiswa: 0,
    bukuDipinjam: 0,
    bukuTersedia: 0,
  });
  const [grafikData, setGrafikData] = useState([]);
  const [topBuku, setTopBuku] = useState([]);
  const [transaksiTerakhir, setTransaksiTerakhir] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setStats(response.data.statistik);
        setTopBuku(response.data.topBuku || []);
        setTransaksiTerakhir(response.data.transaksiTerakhir || []);
        setGrafikData(response.data.grafikPeminjaman || []);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="dashboard"><p>Loading...</p></div>;
  }

  return (
    <div className="dashboard">
      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#3b82f6' }}>
            <FaBook />
          </div>
          <div className="stat-info">
            <h3>Total Buku</h3>
            <p>{stats.totalBuku}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#10b981' }}>
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>Total Siswa</h3>
            <p>{stats.totalSiswa}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#f59e0b' }}>
            <FaCartPlus />
          </div>
          <div className="stat-info">
            <h3>Buku Dipinjam</h3>
            <p>{stats.bukuDipinjam}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#06b6d4' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-info">
            <h3>Buku Tersedia</h3>
            <p>{stats.bukuTersedia}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="chart-grid">
        <div className="card">
          <h3>Top 5 Buku Populer</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Dipinjam</th>
              </tr>
            </thead>
            <tbody>
              {topBuku.map((book, idx) => (
                <tr key={idx}>
                  <td>{book.judul}</td>
                  <td>{book.total_pinjam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Transaksi Terakhir</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Siswa</th>
                <th>Tanggal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transaksiTerakhir.map((trans, idx) => (
                <tr key={idx}>
                  <td>{trans.nama}</td>
                  <td>{new Date(trans.tanggal_pinjam).toLocaleDateString('id-ID')}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      backgroundColor: trans.status === 'aktif' ? '#dbeafe' : '#fee2e2',
                      color: trans.status === 'aktif' ? '#0369a1' : '#dc2626'
                    }}>
                      {trans.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
