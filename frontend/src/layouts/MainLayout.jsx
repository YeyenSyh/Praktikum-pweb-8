import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./MainLayout.css";

import { Outlet } from "react-router-dom";

export default function MainLayout() {
    return (
        <div className="layout">
            <Sidebar />

            <div className="main-content">
                <Navbar />

                <div className="page-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}