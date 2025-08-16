import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthForm from './features/auth/AuthForm';
import Sidebar from './components/Sidebar';
import MainContent from './features/video/MainContent';
import UploadPage from './features/video/UploadPage';
import SearchPage from './features/video/SearchPage';
import ProfilePage from './features/profile/ProfilePage';
import SavedPage from './features/video/SavedPage';
import MyVideosPage from './features/video/MyVideosPage';
import { authService } from './services/authService';
import './App.css';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [form, setForm]   = useState({
    username: '', password: '',
    name: '', phone: '',
    email: '', consent: false
  });
  const [mode, setMode]   = useState('login');
  const [error, setError] = useState('');

  const toggleMode = () => {
    setError('');
    setForm({
      username: '', password: '',
      name: '', phone: '',
      email: '', consent: false
    });
    setMode(prev => (prev === 'login' ? 'register' : 'login'));
  };

  const handleAuth = async () => {
    setError('');
    try {
      if (mode === 'login') {
        const data = await authService.login(form.username, form.password);
        localStorage.setItem('token', data.token);
        setToken(data.token);
      } else {
        await authService.register(form);
        setMode('login');
        setError('회원가입이 완료되었습니다. 로그인해주세요.');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (!token || mode !== 'login') {
    return (
      <AuthForm
        mode={mode}
        form={form}
        setForm={setForm}
        error={error}
        handleAuth={handleAuth}
        toggleMode={toggleMode}
      />
    );
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />
        <Routes>
          <Route path="/" element={<MainContent token={token} />} />
          <Route path="/upload" element={<UploadPage token={token} />} />
          <Route path="/search" element={<SearchPage   token={token} />} />
          <Route path="/profile" element={<ProfilePage token={token} />} />
          <Route path="/saved" element={<SavedPage token={token} />} />
          <Route path="/videos/mine" element={<MyVideosPage token={token}/>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}