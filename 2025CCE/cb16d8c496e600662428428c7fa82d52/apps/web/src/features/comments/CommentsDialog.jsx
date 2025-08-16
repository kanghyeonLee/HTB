import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  Avatar,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import { FaPaperPlane } from 'react-icons/fa';

export default function CommentsDialog({ open, onClose, videoId, token, onCommentAdded }) {
  const [comments, setComments]   = useState([]);
  const [input, setInput]         = useState('');
  const [error, setError]         = useState('');

  useEffect(() => {
    if (!open) return;
    (async () => {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setComments(await res.json());
    })();
  }, [open, videoId, token]);

  const submit = async () => {
    setError('');
    if (!input.trim()) {
      setError('댓글을 입력하세요.');
      return;
    }
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ content: input.trim() })
    });
    if (res.status === 401) {
      localStorage.removeItem('token');
      return window.location.reload();
    }
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || '댓글 작성 실패');
      return;
    }
    setComments(prev => [...prev, json]);
    if (onCommentAdded) {
        onCommentAdded(json.comments);
    }
    setInput('');
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>댓글</DialogTitle>
      <DialogContent sx={{ pb: 2 }}>
        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
          {comments.map(c => (
            <ListItem key={c.id} alignItems="flex-start">
              <ListItemAvatar>
                {c.avatar
                  ? <Avatar src={`${c.avatar}`} />
                  : <Avatar>{c.username[0]}</Avatar>}
              </ListItemAvatar>
              <ListItemText
                primary={`@${c.username}`}
                secondary={
                  <>
                    <Typography component="span">{c.content}</Typography>
                    <Typography component="span" sx={{ display:'block', fontSize:10, color:'gray' }}>
                      {new Date(c.createdAt).toLocaleString()}
                    </Typography>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>

        <Box sx={{ display:'flex', mt:2 }}>
          <TextField
            fullWidth
            placeholder="댓글을 입력하세요"
            value={input}
            onChange={e => setInput(e.target.value)}
            error={!!error}
            helperText={error}
          />
          <Button
            onClick={submit}
            sx={{ ml:1, minWidth: '48px' }}
          >
            <FaPaperPlane />
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
