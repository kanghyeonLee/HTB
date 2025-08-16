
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
  FaShare,
  FaUserCircle
} from 'react-icons/fa';
import PreviewVideo   from './PreviewVideo';
import VideoPlayer    from './VideoPlayer';
import CommentsDialog from '../comments/CommentsDialog';
import EmptyState from '../../components/EmptyState';
import './SearchPage.css';

export default function MyVideosPage({ token }) {
  const [videos, setVideos]             = useState([]);
  const [selectedIndex, setIndex]       = useState(null);
  const [commentsOpen, setCommentsOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/videos/mine', {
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

  const prevVideo = () => setIndex(i => (i > 0 ? i - 1 : i));
  const nextVideo = () => setIndex(i => (i < videos.length - 1 ? i + 1 : i));

  const toggleLike = async () => {
    const v = videos[selectedIndex];
    const res = await fetch(
      `/api/videos/${v.id}/like`,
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
    const v = videos[selectedIndex];
    const res = await fetch(
      `/api/videos/${v.id}/bookmark`,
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

  const handleShare = async () => {
    const v = videos[selectedIndex];
    const shareUrl = `${window.location.origin}/?video=${v.id}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        alert('링크가 복사되었습니다!');
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('링크가 복사되었습니다!');
      }

      const res = await fetch(
        `/api/videos/${v.id}/share`,
        { method: 'PUT', headers: { Authorization: `Bearer ${token}` } }
      );
      const { shares } = await res.json();
      setVideos(prev => {
        const copy = [...prev];
        copy[selectedIndex] = { ...copy[selectedIndex], shares };
        return copy;
      });
    } catch (err) {
      console.error('공유 중 오류:', err);
      alert('링크 복사에 실패했습니다.');
    }
  };

  const selected = selectedIndex !== null ? videos[selectedIndex] : null;

  if (videos.length === 0) {
    return (
      <EmptyState 
        title="아직 업로드한 영상이 없어요!"
        subtitle="나만의 첫 영상을 업로드해서 다른 사람들과 공유해보세요.\n멋진 영상을 기다리고 있어요!"
        icon={<FaUserCircle size={80} />}
        showUploadButton={true}
      />
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Grid container spacing={2}>
        {videos.map((v, i) => (
          <Grid item key={v.id} xs={12} sm={6} md={4} lg={3}>
            <Card sx={{ position: 'relative' }}>
              <div className={`privacy-badge ${v.isPrivate ? 'private' : 'public'}`}>
                {v.isPrivate ? '비공개' : '공개'}
              </div>

              <CardActionArea onClick={() => setIndex(i)}>
                <PreviewVideo url={v.url} token={token} />
                <div className="card-meta">
                  {v.avatar && (
                    <img
                      src={v.avatar}
                      className="thumb-avatar"
                      alt="avatar"
                    />
                  )}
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
              <button onClick={prevVideo}><FaArrowUp /></button>
              <button onClick={nextVideo}><FaArrowDown /></button>

              <div
                className="action-btn"
                onClick={toggleLike}
                style={{ color: selected.liked ? 'red' : undefined, cursor: 'pointer' }}
              >
                <FaHeart /><span>{selected.likes}</span>
              </div>

              <div
                className="action-btn"
                onClick={() => setCommentsOpen(true)}
                style={{ cursor: 'pointer' }}
              >
                <FaCommentDots /><span>{selected.comments}</span>
              </div>

              <div
                className="action-btn"
                onClick={toggleBookmark}
                style={{ color: selected.bookmarked ? 'blue' : undefined, cursor: 'pointer' }}
              >
                <FaBookmark />
              </div>

              <div
                className="action-btn"
                onClick={handleShare}
                style={{ cursor: 'pointer' }}
              >
                <FaShare /><span>{selected.shares}</span>
              </div>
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
