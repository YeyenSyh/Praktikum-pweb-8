import { useState } from "react";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { login } from "../services/authService";
import "./Login.css";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const data = await login(username, password);
            if (data.success) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                // Reload to trigger App.jsx useEffect
                window.location.href = "/dashboard";
            }
        } catch (err) {
            setError(err.response?.data?.message || "Login Gagal");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-left">
                <div className="overlay">
                    <h1>E-Library</h1>
                    <p>Sistem Informasi Manajemen Perpustakaan Modern</p>
                </div>
            </div>
            <div className="login-right">
                <div className="login-card">
                    <h2>Selamat Datang</h2>
                    <p>Silakan login ke akun Anda</p>
                    {error && <div className="error-message">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <FaUser className="icon" />
                            <input 
                                type="text" 
                                placeholder="Username" 
                                value={username} 
                                onChange={(e) => setUsername(e.target.value)} 
                                required 
                            />
                        </div>
                        <div className="input-group">
                            <FaLock className="icon" />
                            <input 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Password" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                            />
                            <div className="eye" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </div>
                        </div>
                        <button type="submit" disabled={loading}>
                            {loading ? "Loading..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
