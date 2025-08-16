import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  LinearProgress,
  FormControlLabel,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';

export default function UploadPage({ token }) {
  const [intro, setIntro] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [isPrivate,  setIsPrivate]  = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [progress, setProgress] = useState(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const validate = async () => {
      try {
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.status === 401) {
          localStorage.removeItem('token');
          window.location.reload();
        }
      } catch (e) {
        console.error('인증 검증 실패', e);
        localStorage.removeItem('token');
        window.location.reload();
      }
    };
    if (token) validate();
  }, [token]);

  useEffect(() => {
    if (!videoFile) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(videoFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  useEffect(() => {
    let interval;
    if (isRateLimited && remainingTime > 0) {
      interval = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            setIsRateLimited(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRateLimited, remainingTime]);

  const doSubmit = () => {
    setProgress(0);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('intro', intro);
    formData.append('video', videoFile);
    formData.append('isPrivate', isPrivate);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/videos', true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = e => {
      if (e.lengthComputable) {
        setProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status === 401) {
        localStorage.removeItem('token');
        window.location.reload();
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        setSuccess('업로드 성공!');
        setIntro('');
        setVideoFile(null);
      } else {
        let msg = '업로드 실패';
        try {
          const res = JSON.parse(xhr.responseText);
          msg = res.error || msg;
          if (xhr.status === 429 && res.remainingTime) {
            setIsRateLimited(true);
            setRemainingTime(res.remainingTime);
          }
        } catch {}
        setError(msg);
      }
      setProgress(null);
    };

    xhr.onerror = () => {
      setError('업로드 중 오류가 발생했습니다.');
      setProgress(null);
    };

    xhr.send(formData);
  };

  const handleFormSubmit = e => {
    e.preventDefault();
    if (!intro || !videoFile) {
      setError('동영상 소개와 비디오 파일을 모두 입력해주세요.');
      return;
    }
    if (!isPrivate) {
      setConfirmOpen(true);
    } else {
      doSubmit();
    }
  };

  const isUploading = progress !== null;

   return (
    <div className="upload-container">
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            비디오 업로드
          </Typography>

          <FormControlLabel
            control={
              <Switch
                checked={isPrivate}
                onChange={e => setIsPrivate(e.target.checked)}
                disabled={isUploading}
              />
            }
            label="나만 보기"
          />

          {isUploading && (
            <Box sx={{ width: '100%', mb: 2 }}>
              <LinearProgress variant="determinate" value={progress} />
              <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                업로드 중... {progress}%
              </Typography>
            </Box>
          )}

          {isRateLimited && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              업로드 제한: {remainingTime}초 후에 다시 업로드할 수 있습니다.
            </Alert>
          )}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          {previewUrl && (
            <Box sx={{ mb: 2, textAlign: 'center' }}>
              <video
                src={previewUrl}
                controls
                style={{ width: '100%', maxHeight: '300px', borderRadius: '4px' }}
              />
            </Box>
          )}

          <Box component="form" onSubmit={handleFormSubmit} noValidate>
            <TextField
              fullWidth
              label="동영상 한줄 소개"
              margin="normal"
              value={intro}
              onChange={e => setIntro(e.target.value)}
              disabled={isUploading}
            />

            <Button
              variant="contained"
              component="label"
              fullWidth
              sx={{
                mt: 2,
                backgroundColor: 'black',
                color: 'white',
                '&:hover': { backgroundColor: '#333' }
              }}
              disabled={isUploading}
            >
              비디오 파일 선택
              <input
                type="file"
                accept="video/*"
                hidden
                onChange={e => setVideoFile(e.target.files[0])}
              />
            </Button>
            {videoFile && (
              <Typography sx={{ mt: 1 }}>{videoFile.name}</Typography>
            )}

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
              disabled={isUploading || isRateLimited}
            >
              업로드
            </Button>
          </Box>
        </Paper>
      </Container>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ textAlign: 'center' }}>업로드 확인</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ textAlign: 'center' }}>
            지금 업로드 하는 영상은 다른 사람도 볼 수 있어요.
            영상을 업로드 할까요?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 2, px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setConfirmOpen(false);
              doSubmit();
            }}
            disabled={isUploading}
            variant="contained"
            sx={{ backgroundColor: 'black', color: 'white', '&:hover': { backgroundColor: '#333' } }}
          >
            업로드
          </Button>
          <Button
            onClick={() => setConfirmOpen(false)}
            disabled={isUploading}
            variant="outlined"
            sx={{ backgroundColor: 'white', color: 'black', border: '1px solid black', '&:hover': { backgroundColor: '#f0f0f0' } }}
          >
            취소
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}