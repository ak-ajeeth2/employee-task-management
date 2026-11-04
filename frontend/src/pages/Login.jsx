import React from 'react';
import { useState } from 'react';
import { useNavigate,Link  } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye,
  FaEyeSlash, FaTasks,
  FaUsers, FaChartLine,
} from "react-icons/fa";

import { loginUser } from '../services/authService';
import useAuth from '../hooks/useAuth';
import { toast } from 'react-toastify';



function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    
    const [showPassword, setShowPassword] = useState(false);
    const [loading,setLoading]=useState(false);
    const [formData, setFormData] = useState({
        email: "",
         password: "",
      });


    const handleChange = (e) => {
        setFormData({
        ...formData,
        [e.target.name]: e.target.value,
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const data = await loginUser(formData);
            console.log("Login response:",data);
            login(data.token, data.user);
            console.log("After login function", data);
            toast.success(data.message);
            navigate('/');
            
        } catch (error) {
        toast.error(error.response?.data?.message ||
        "Login Failed, Something went wrong !"); 
        } finally {
            setLoading(false);
        }

    }

  return (
    <div className="auth-page">
        {/* left side */}
        <div className="auth-left">
            <div className="brand">
                <h1>Employee Task Manager</h1>
                <p>
                Organize tasks, manage employees and monitor progress from one
                powerful dashboard.
                </p>
            </div>
            <div className="feature-list">

            <div className="feature-item">
                <FaTasks />
                <span>Task Management</span>
            </div>

            <div className="feature-item">
                <FaUsers />
                <span>Employee Management</span>
            </div>

            <div className="feature-item">
                <FaChartLine />
                <span>Analytics Dashboard</span>
            </div>

            </div>

        </div>


        {/* Right side */} 
        <div className="auth-right">

            <div className="auth-card">

            <h2>Welcome Back 👋</h2>

            <p>Sign in to continue</p>

            <form onSubmit={handleSubmit}>

                <div className="input-group">

                <FaEnvelope className="input-icon" />

                <input type="email"  name="email"  placeholder="Email Address"
                    value={formData.email} onChange={handleChange}  required />
                </div>

                <div className="input-group">

                <FaLock className="input-icon" />

                <input type={showPassword ? "text" : "password"}
                    name="password" placeholder="Password"
                    value={formData.password} onChange={handleChange} required />

                <button type="button" className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)  } >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>

                </div>

                <button className="login-btn" type="submit"disabled={loading}>
                {loading ? "Logging in..." : "Login"}
                </button>

            </form>

            <p className="auth-link">
                Don't have an account?

                <Link to="/register">
                Register
                </Link>

            </p>

            </div>

        </div>

    </div>
  )
}

export default Login;