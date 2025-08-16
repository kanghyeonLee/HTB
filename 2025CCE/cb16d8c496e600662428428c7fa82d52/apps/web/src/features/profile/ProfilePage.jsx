import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Avatar,
  Alert
} from '@mui/material';

export default function ProfilePage({ token }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.status === 401) {
          localStorage.removeItem('token');
          window.location.reload();
          return;
        }
        if (!res.ok) throw new Error('프로필 조회 실패');
        const u = await res.json();
        setData(u);
        setForm({
          name: u.name,
          phone: u.phone,
          email: u.email,
          password: ''
        });
        setPreview(u.avatar ? u.avatar : '');
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [token]);

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); 
    setSuccess('');
    if (avatarFile && avatarFile.size > 2 * 1024 * 1024) {
      return setError('이미지는 2MB 이하만 업로드할 수 있습니다.');
    }
    if (!form.password) {
      return setError('변경 전 비밀번호를 입력해주세요.');
    }

    const fd = new FormData();
    fd.append('password', form.password);
    if (avatarFile) {
      fd.append('avatar', avatarFile);
    }

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      if (res.status === 401) {
        localStorage.removeItem('token');
        window.location.reload();
        return;
      }
      const json = await res.json();
      if (!res.ok) {
          return setError(
          json.error && json.error.includes('File too large')
            ? '이미지는 2MB 이하만 업로드할 수 있습니다.'
            : (json.error || '업데이트 실패')
        );
      }
      setSuccess('프로필이 업데이트되었습니다.');
      setForm(f => ({ ...f, password: '' }));
      setAvatarFile(null);
      if (json.avatar) {
        setPreview(`${json.avatar}?t=${Date.now()}`);
      }
    } catch (err) {
      console.error(err);
      setError('서버 오류');
    }
  };

  if (!data) return <div className="loading">로딩중...</div>;

  return (
    <div className="upload-container">
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            프로필 편집
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Avatar
                src={preview}
                sx={{ width: 80, height: 80, margin: '0 auto' }}
              />
              <Button component="label" sx={{ mt: 1 }}>
                사진 변경
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={e => {
                    const file = e.target.files[0];
                    setAvatarFile(file);
                    setPreview(URL.createObjectURL(file));
                  }}
                />
              </Button>
            </Box>

            <TextField
              fullWidth
              label="이름"
              margin="normal"
              value={form.name}
              disabled
            />
            <TextField
              fullWidth
              label="전화번호"
              margin="normal"
              value={form.phone}
              disabled
            />
            <TextField
              fullWidth
              label="이메일"
              type="email"
              margin="normal"
              value={form.email}
              disabled
            />
            <TextField
              fullWidth
              label="현재 비밀번호"
              type="password"
              margin="normal"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              helperText="프로필 변경을 위해 비밀번호를 입력해주세요"
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                backgroundColor: 'black',
                color: 'white',
                '&:hover': { backgroundColor: '#333' }
              }}
            >
              저장
            </Button>
          </Box>
        </Paper>
      </Container>
    </div>
  );
}
