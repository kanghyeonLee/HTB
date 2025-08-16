import React, { useState, useEffect } from 'react';
import {
  Container,
  TextField,
  Box,
  Grid,
  Card,
  CardActionArea,
  Dialog,
  DialogContent,
  Typography
} from '@mui/material';
import {
  FaSearch,
  FaEllipsisH,
  FaArrowUp,
  FaArrowDown,
  FaCommentDots,
  FaHeart,
  FaBookmark,
  FaShare
} from 'react-icons/fa';
import VideoPlayer from './VideoPlayer';
import PreviewVideo from './PreviewVideo';
import CommentsDialog from '../comments/CommentsDialog';
import EmptyState from '../../components/EmptyState';
import './SearchPage.css';

export default function SearchPage({ token }) {
  const [search, setSearch]         = useState('');
  const [videos, setVideos]         = useState([]);
  const [selectedIndex, setIndex]   = useState(null);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const fetchVideos = async (q) => {
    const qs = q ? `?search=${encodeURIComponent(q)}` : '';
    const res = await fetch(`/api/videos${qs}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.status === 401) {
      localStorage.removeItem('token');
      window.location.reload();
      return;
    }
    if (res.ok) {
      const list = await res.json();
      setVideos(list);
      setIndex(null);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const onSearch = e => {
    e.preventDefault();
    fetchVideos(search);
  };

  const prevVideo = () => {
    setIndex(i => (i > 0 ? i - 1 : i));
  };
  const nextVideo = () => {
    setIndex(i => (i < videos.length - 1 ? i + 1 : i));
  };

  const selected = selectedIndex !== null ? videos[selectedIndex] : null;

  const toggleLike = async () => {
    if (!selected) return;
    try {
      const res = await fetch(
        `/api/videos/${selected.id}/like`,
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (res.status === 401) {
        localStorage.removeItem('token');
        window.location.reload();
        return;
      }
      const json = await res.json();
      setVideos(prev => {
        const copy = [...prev];
        copy[selectedIndex] = { 
          ...copy[selectedIndex], 
          likes:  json.likes, 
          liked:  json.liked 
        };
        return copy;
      });
    } catch (err) {
      console.error('Like toggle failed:', err);
    }
  };

  const toggleBookmark = async () => {
    if (!selected) return;
    const res = await fetch(
      `/api/videos/${selected.id}/bookmark`,
      { method: 'PUT', headers: { Authorization: `Bearer ${token}` } }
    );
    if (res.status === 401) {
      localStorage.removeItem('token');
      return window.location.reload();
    }
    const { bookmarked } = await res.json();
    setVideos(prev => {
      const copy = [...prev];
      copy[selectedIndex] = { ...copy[selectedIndex], bookmarked };
      return copy;
    });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box component="form" onSubmit={onSearch} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="검색"
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <FaSearch style={{ marginRight: 8 }} /> }}
        />
      </Box>

      {videos.length === 0 && search ? (
        <EmptyState 
          title="검색 결과가 없어요!"
          subtitle={`"${search}"에 대한 검색 결과를 찾을 수 없습니다.\n다른 키워드로 검색해보세요!`}
          icon={<FaSearch size={80} />}
          showUploadButton={false}
        />
      ) : videos.length === 0 ? (
        <EmptyState 
          title="영상을 검색해보세요!"
          subtitle="원하는 영상을 찾기 위해 키워드를 입력해주세요.\n다양한 흥미로운 영상들이 기다리고 있어요!"
          icon={<FaSearch size={80} />}
          showUploadButton={false}
        />
      ) : (
        <Grid container spacing={2}>
        {videos.map((v, i) => (
          <Grid item key={v.id} xs={12} sm={6} md={4} lg={3}>
            <Card>
              <CardActionArea onClick={() => setIndex(i)}>
                <PreviewVideo url={v.url} token={token} />
                <div className="card-meta">
                  {v.avatar && <img src={v.avatar} className="thumb-avatar" />}
                  <span className="thumb-username">@{v.username}</span>
                </div>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
        </Grid>
      )}
      
      {selected && (
        <Dialog
          open
          onClose={() => setIndex(null)}
          maxWidth="lg"
          fullWidth
        >
          <DialogContent className="modal-container">
            <div className="main">
              <VideoPlayer video={selected} token={token} />
              <div className="overlay-top"><FaEllipsisH /></div>
              <div className="text-overlay">
                <div className="user-info">
                  {selected.avatar && <img src={selected.avatar} alt="avatar" />}
                  <span>@{selected.username}</span>
                </div>
                <div className="desc">{selected.intro}</div>
              </div>
            </div>
            <aside className="actions">
              <button onClick={prevVideo}><FaArrowUp/></button>
              <button onClick={nextVideo}><FaArrowDown/></button>

              <div
                className="action-btn"
                onClick={toggleLike}
                style={{ color: selected.liked ? 'red' : undefined, cursor: 'pointer' }}
              >
                <FaHeart/><span>{selected.likes}</span>
              </div>

              <div
                className="action-btn"
                onClick={() => setCommentsOpen(true)}
                style={{ cursor: 'pointer' }}
              >
                <FaCommentDots/><span>{selected.comments}</span>
              </div>

              <div
                className="action-btn"
                onClick={toggleBookmark}
                style={{ color: selected.bookmarked ? 'blue' : undefined, cursor: 'pointer' }}
              >
                <FaBookmark/>
              </div>
              <div className="action-btn"><FaShare/><span>{selected.shares}</span></div>
            </aside>
          </DialogContent>
        </Dialog>
      )}

      {selected && (
        <CommentsDialog
          open={commentsOpen}
          onClose={() => setCommentsOpen(false)}
          videoId={selected.id}
          token={token}
          onCommentAdded={newCount => {
            setVideos(prev => {
              const copy = [...prev];
              copy[selectedIndex] = { 
                ...copy[selectedIndex], 
                comments: newCount 
              };
              return copy;
            });
          }}
        />
      )}
    </Container>
  );
}
