import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Link,
  Box,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { authService } from '../../services/authService';

export default function AuthForm({ mode, form, setForm, error, handleAuth, toggleMode }) {
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [phoneAvailable, setPhoneAvailable] = useState(null);
  const [emailAvailable, setEmailAvailable] = useState(null);
  const [consentChecked, setConsentChecked] = useState(false);
  
  const checkUsername = async () => {
    if (!form.username) return;
    try {
      const { available } = await authService.checkUsername(form.username);
      setUsernameAvailable(available);
    } catch (err) {
      console.error('Username check failed:', err);
    }
  };

  const checkPhone = async () => {
    if (!form.phone) return;
    const numeric = form.phone.replace(/\D/g, '');
    setForm({ ...form, phone: numeric });
    const regex = /^\d{10,11}$/;
    if (!regex.test(numeric)) {
      setPhoneAvailable(false);
      return;
    }
    try {
      const { available } = await authService.checkPhone(numeric);
      setPhoneAvailable(available);
    } catch (err) {
      console.error('Phone check failed:', err);
    }
  };

  const checkEmail = async () => {
    if (!form.email) return;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(form.email)) {
      setEmailAvailable(false);
      return;
    }
    try {
      const { available } = await authService.checkEmail(form.email);
      setEmailAvailable(available);
    } catch (err) {
      console.error('Email check failed:', err);
    }
  };

  if (mode === 'register' && !form.consent) {
    return (
      <div className="auth-container">
        <Container maxWidth="sm">
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom>
              개인정보 처리방침 동의
            </Typography>
            <Box sx={{ maxHeight: 300, overflow: 'auto', mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                <strong>개인정보 처리방침</strong><br/><br/>
                
                <strong>1. 개인정보의 처리 목적</strong><br/>
                당사는 다음의 목적을 위하여 개인정보를 처리합니다:<br/>
                - 회원 가입 및 관리<br/>
                - 서비스 제공 및 운영<br/>
                - 동영상 업로드 및 공유 서비스<br/>
                - 고객 지원 및 문의 응답<br/><br/>
                
                <strong>2. 처리하는 개인정보의 항목</strong><br/>
                필수항목: 아이디, 비밀번호, 이름, 전화번호, 이메일<br/>
                선택항목: 프로필 사진<br/>
                자동 수집: IP주소, 쿠키, 접속 로그<br/><br/>
                
                <strong>3. 개인정보의 처리 및 보유 기간</strong><br/>
                회원탈퇴 시까지 보유하며, 탈퇴 후 즉시 파기합니다.<br/>
                단, 관련 법령에 따라 보존 의무가 있는 경우 해당 기간 동안 보관합니다.<br/><br/>
                
                <strong>4. 개인정보의 제3자 제공</strong><br/>
                원칙적으로 개인정보를 제3자에게 제공하지 않습니다.<br/>
                단, 법령에 의한 요구가 있는 경우 예외로 합니다.<br/><br/>
                
                <strong>5. 개인정보의 파기</strong><br/>
                보유기간 경과 시 지체 없이 파기하며, 전자적 파일은 복구 불가능한 방법으로 삭제합니다.<br/><br/>
                
                <strong>6. 정보주체의 권리</strong><br/>
                개인정보 열람, 정정·삭제, 처리정지 요구권이 있으며, 개인정보보호책임자를 통해 행사할 수 있습니다.<br/><br/>
                
                <strong>7. 개인정보 보호책임자</strong><br/>
                연락처: privacy@minitalk.com<br/><br/>
                
                본 방침은 2025년 8월 16일부터 시행됩니다.
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  checked={consentChecked}
                  onChange={e => setConsentChecked(e.target.checked)}
                />
              }
              label="개인정보 처리방침에 동의합니다"
            />
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 2, backgroundColor: 'black', color: 'white', '&:hover': { backgroundColor: '#333' } }}
              disabled={!consentChecked}
              onClick={() => setForm({ ...form, consent: true })}
            >
              동의 후 계속
            </Button>
            <Typography align="center" sx={{ mt: 2 }}>
              <Link component="button" onClick={toggleMode}>
                로그인으로 돌아가기
              </Link>
            </Typography>
          </Paper>
        </Container>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <Container maxWidth="xs">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" align="center">
            {mode === 'login' ? '로그인' : '회원가입'}
          </Typography>
          {error && (
            <Typography color="error" align="center" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
          <Box
            component="form"
            onSubmit={e => {
              e.preventDefault();
              handleAuth();
            }}
            sx={{ mt: 2 }}
            noValidate
          >
            {mode === 'register' && (
              <>
                <TextField
                  fullWidth
                  label="아이디"
                  margin="normal"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  onBlur={checkUsername}
                  error={usernameAvailable === false}
                  helperText={usernameAvailable === false ? '이미 사용중인 아이디입니다.' : ''}
                />
                <TextField
                  fullWidth
                  label="비밀번호"
                  type="password"
                  margin="normal"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <TextField
                  fullWidth
                  label="이름"
                  margin="normal"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
                <TextField
                  fullWidth
                  label="전화번호"
                  margin="normal"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  onBlur={checkPhone}
                  error={phoneAvailable === false}
                  helperText={phoneAvailable === false ? '전화번호 형식 오류 또는 중복된 번호입니다' : ''}
                  inputProps={{ inputMode: 'numeric', pattern: '\\d*' }}
                />
                <TextField
                  fullWidth
                  label="이메일"
                  type="email"
                  margin="normal"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  onBlur={checkEmail}
                  error={emailAvailable === false}
                  helperText={emailAvailable === false ? '이메일 형식 오류 또는 중복된 이메일입니다.' : ''}
                />
              </>
            )}
            {mode === 'login' && (
              <>
                <TextField
                  fullWidth
                  label="아이디"
                  margin="normal"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                />
                <TextField
                  fullWidth
                  label="비밀번호"
                  type="password"
                  margin="normal"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
              </>
            )}
            <Button
              fullWidth
              type="submit"
              variant="contained"
              sx={{ mt: 3, backgroundColor: 'black', color: 'white', '&:hover': { backgroundColor: '#333' } }}
            >
              {mode === 'login' ? '로그인' : '회원가입'}
            </Button>
            <Typography align="center" sx={{ mt: 2 }}>
              {mode === 'login' ? (
                <Link component="button" onClick={toggleMode}>
                  계정이 없으신가요? 회원가입
                </Link>
              ) : (
                <Link component="button" onClick={toggleMode}>
                  로그인으로 돌아가기
                </Link>
              )}
            </Typography>
          </Box>
        </Paper>
      </Container>
    </div>
  );
}