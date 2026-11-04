import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { FaSignOutAlt, FaUserCircle } from "react-icons/fa";

function Navbar() {
  const {user, logout} = useAuth();
  const navigate = useNavigate();
  const handleLogout = () =>{
    logout();
    navigate('/login', { replace: true });
  };

  return (
      <header className="navbar">
      <div>
        <h2>Employee Task Management</h2>
      </div>

      <div className="navbar-right">
        <div className="user-info">
          <FaUserCircle size={38} />
          <div>
            <small>Welcome,</small>
            <h4>{user?.name}</h4>
            <small>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </small>
          </div>
        </div>

        <button className="logout-btn-nav" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;