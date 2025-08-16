import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaSearch,
  FaUpload,
  FaUser,
  FaEllipsisH,
  FaBookmark
} from 'react-icons/fa';

export default function Sidebar() {
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <aside className="sidebar">
      <div className="logo">MiniTalk</div>
      <nav>
        <ul>
          <li onClick={() => navigate('/')}>
            <FaHome /><span>추천</span>
          </li>
          <li onClick={() => navigate('/search')}>
            <FaSearch /><span>탐색</span>
          </li>
          <li onClick={() => navigate('/upload')}>
            <FaUpload /><span>업로드</span>
          </li>
          <li onClick={() => navigate('/profile')}>
            <FaUser /><span>프로필</span>
          </li>
          <li
            onClick={() => setMoreOpen(open => !open)}
            style={{ position: 'relative' }}
          >
            <FaEllipsisH /><span>더보기</span>
          </li>
          {moreOpen && (
            <ul className="submenu">
              <li
                onClick={() => {
                  navigate('/saved');
                  setMoreOpen(false);
                }}
              >
                <FaBookmark /><span>저장한 영상</span>
              </li>
              <li onClick={() => { navigate('/videos/mine'); setMoreOpen(false); }}>
                <FaUser/><span>업로드한 영상</span>
              </li>
            </ul>
          )}
        </ul>
      </nav>
    </aside>
  );
}
