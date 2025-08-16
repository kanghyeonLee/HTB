import React, { useState, useEffect } from 'react';
import VideoPlayer from './VideoPlayer';
import CommentsDialog from '../comments/CommentsDialog';
import EmptyState from '../../components/EmptyState';
import {
  FaEllipsisH,
  FaArrowUp,
  FaArrowDown,
  FaCommentDots,
  FaHeart,
  FaBookmark,
  FaShare,
  FaVideo
} from 'react-icons/fa';

export default function MainContent({ token }) {
  const [videos, setVideos] = useState([]);
  const [idx, setIdx] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);

  useEffect(() => {
    if (!token) return;

    const fetchVideos = async () => {
      try {
        const res = await fetch('/api/videos', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.status === 401) {
          localStorage.removeItem('token');
          window.location.reload();
          return;
        }
        if (!res.ok) {
          console.error('Video fetch failed:', res.status);
          return;
        }
        const list = await res.json();
        setVideos(list);
        const params = new URLSearchParams(window.location.search);
        const vid    = params.get('video');
        if (vid) {
          const found = list.findIndex(v => String(v.id) === vid);
          setIdx(found >= 0 ? found : 0);
        } else {
          setIdx(0);
        }
      } catch (err) {
        console.error('Video fetch error:', err);
      }
    };

    fetchVideos();
  }, [token]);

  if (!videos.length) {
    return (
      <EmptyState 
        title="첫 번째 영상의 주인공이 되어보세요!"
        subtitle="아직 등록된 영상이 없습니다.\n 지금 바로 멋진 영상을 업로드해서 다른 사람들과 공유해보세요!"
        icon={<FaVideo size={80} />}
        showUploadButton={true}
      />
    );
  }

  const v = videos[idx];

  const toggleLike = async () => {
    try {
      const res = await fetch(
        `/api/videos/${v.id}/like`,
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
        copy[idx] = { ...copy[idx], likes: json.likes, liked: json.liked };
        return copy;
      });
    } catch (err) {
      console.error('Like toggle failed', err);
    }
  };

  const handleShare = async () => {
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
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (res.status === 401) {
        localStorage.removeItem('token');
        return window.location.reload();
      }
      const { shares } = await res.json();
      setVideos(prev => {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], shares };
        return copy;
      });
    } catch (err) {
      console.error('공유 중 오류:', err);
      alert('링크 복사에 실패했습니다.');
    }
  };

  return (
    <>
      <main className="main">
        <VideoPlayer video={v} token={token} />
        <div className="overlay-top"><FaEllipsisH /></div>
        <div className="text-overlay">
          <div className="user-info">
            {v.avatar && <img src={v.avatar} alt="avatar" />}
            <span>@{v.username}</span>
          </div>
          <div className="desc">{v.intro}</div>
        </div>
      </main>

      <aside className="actions">
        <button onClick={() => setIdx(i => (i > 0 ? i - 1 : i))}>
          <FaArrowUp />
        </button>
        <button onClick={() => setIdx(i => (i < videos.length - 1 ? i + 1 : i))}>
          <FaArrowDown />
        </button>

        <div
          className="action-btn"
          onClick={toggleLike}
          style={{ color: v.liked ? 'red' : undefined }}
        >
          <FaHeart /><span>{v.likes}</span>
        </div>

        <div
          className="action-btn"
          onClick={() => setCommentsOpen(true)}
          style={{ cursor: 'pointer' }}
        >
          <FaCommentDots /><span>{v.comments}</span>
        </div>
        <CommentsDialog
          open={commentsOpen}
          onClose={() => setCommentsOpen(false)}
          videoId={v.id}
          token={token}
          onCommentAdded={newCount => {
          setVideos(prev => {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], comments: newCount };
            return copy;
            });
          }}
        />
        <div
          className="action-btn"
          onClick={async () => {
            const res = await fetch(
              `/api/videos/${v.id}/bookmark`,
              { method:'PUT', headers:{ Authorization:`Bearer ${token}` } }
            );
            if (res.status===401) {
              localStorage.removeItem('token');
              return window.location.reload();
            }
            const { bookmarked } = await res.json();
            setVideos(prev => {
              const c = [...prev];
              c[idx] = { ...c[idx], bookmarked };
              return c;
            });
          }}
          style={{ color: v.bookmarked ? 'blue' : undefined, cursor: 'pointer' }}
        >
          <FaBookmark />
        </div>
        <div
          className="action-btn"
          onClick={handleShare}
          style={{ cursor: 'pointer' }}
        >
          <FaShare /><span>{v.shares}</span>
        </div>
      </aside>
    </>
  );
}
