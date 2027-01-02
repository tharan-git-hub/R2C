import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import Lenis from 'lenis';
import App from './App.jsx';
import './index.css';

if (!import.meta.env.DEV) {
  axios.defaults.baseURL = import.meta.env.VITE_API_URL;
}

requestAnimationFrame(raf);

ReactDOM.createRoot(document.getElementById('root')).render(<App />);