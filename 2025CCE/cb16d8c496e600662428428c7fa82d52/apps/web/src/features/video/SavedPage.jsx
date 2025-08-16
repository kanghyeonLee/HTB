import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardActionArea,
  Dialog,
  DialogContent
} from '@mui/material';
import {
  FaEllipsisH,
  FaArrowUp,
  FaArrowDown,
  FaCommentDots,
  FaHeart,
  FaBookmark,
  FaShare
} from 'react-icons/fa';
import PreviewVideo from './PreviewVideo';
import VideoPlayer  from './VideoPlayer';
import CommentsDialog from '../comments/CommentsDialog';
import EmptyState from '../../components/EmptyState';
import './SearchPage.css';

export default function SavedPage({ token }) {
  const [videos, setVideos]       = useState([]);
  const [selectedIndex, setIndex] = useState(null);
  const [commentsOpen, setCommentsOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/bookmarks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        localStorage.removeItem('token');
        return window.location.reload();
      }
      if (res.ok) {
        setVideos(await res.json());
        setIndex(null);
      }
    })();
  }, [token]);

  const prevVideo = () => {
    setIndex(i => (i > 0 ? i - 1 : i));
  };
  const nextVideo = () => {
    setIndex(i => (i < videos.length - 1 ? i + 1 : i));
  };

  const selected = selectedIndex !== null ? videos[selectedIndex] : null;

  if (videos.length === 0) {
    return (
      <EmptyState 
        title="저장한 영상이 없어요!"
        subtitle="마음에 드는 영상을 북마크해서 나중에 다시 볼 수 있어요.\n좋아하는 영상들을 모아보세요!"
        icon={<FaBookmark size={80} />}
        showUploadButton={false}
      />
    );
  }

  const toggleLike = async () => {
    if (!selected) return;
    const res = await fetch(
      `/api/videos/${selected.id}/like`,
      { method: 'PUT', headers: { Authorization: `Bearer ${token}` } }
    );
    if (res.status === 401) {
      localStorage.removeItem('token');
      return window.location.reload();
    }
    const { likes, liked } = await res.json();
    setVideos(prev => {
      const copy = [...prev];
      copy[selectedIndex] = { ...copy[selectedIndex], likes, liked };
      return copy;
    });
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

      {selected && (
        <Dialog open onClose={() => setIndex(null)} maxWidth="lg" fullWidth>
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
              copy[selectedIndex] = { ...copy[selectedIndex], comments: newCount };
              return copy;
            });
          }}
        />
      )}
    </Container>
  );
}
