import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import {ToastContainer} from 'react-toastify'
import "react-toastify/dist/ReactToastify.css";
import './index.css'
import './assets/styles/layout.css';
import './assets/styles/dashboard.css'; 
import './assets/styles/task.css';
import './assets/styles/auth.css';
import './assets/styles/employee.css';
import './assets/styles/profile.css'; 

import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
    <App />
    <ToastContainer
       position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    newestOnTop
    closeOnClick
    pauseOnHover
    draggable
    theme="colored"
      />
    </AuthProvider>
  </StrictMode>,
)
