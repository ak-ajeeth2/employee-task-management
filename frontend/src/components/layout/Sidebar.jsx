import React from 'react'
import useAuth from '../../hooks/useAuth';
import { NavLink, useNavigate } from 'react-router-dom';
import {FaHome, FaUsers, FaTasks, FaUser, FaClipboardList , FaSignOutAlt} from 'react-icons/fa'

function Sidebar() { 
    const {user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () =>{
        logout();
        navigate("/login");
    };


  return (
     <div className="sidebar">

      <h2 className="logo">
        📋 TaskFlow
      </h2>

      <nav aria-label="Sidebar Navigation">

        <NavLink to="/">
          <FaHome />
          Dashboard
        </NavLink>

        
        {user?.role === "admin" && (
          <>
              <NavLink to="/tasks">
                <FaTasks />
                Tasks
              </NavLink> 
              <NavLink to="/employees">
                <FaUsers />
                Employees
              </NavLink>
          </>
        )}

        {user?.role === "employee" && (
            <NavLink to="/my-tasks">
            <FaClipboardList />
              My Tasks
            </NavLink>
          )}

        <NavLink to="/profile">
          <FaUser />
          Profile
        </NavLink>

      </nav>

      <button className="logout-btn" onClick={handleLogout}>
        <FaSignOutAlt />
        Logout
      </button>

    </div>
  )
}

export default Sidebar;