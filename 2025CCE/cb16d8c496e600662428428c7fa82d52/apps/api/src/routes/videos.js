const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const uploadRateLimit = require('../middleware/uploadRateLimit');
const multer  = require('multer');
const upload = require('../config/multer');
const { getVideos, uploadVideo, getMyVideos } = require('../controllers/videoController');
const { getComments, postComment } = require('../controllers/commentController');
const { incrementShare } = require('../controllers/shareController');
const { toggleBookmark, getBookmarks } = require('../controllers/bookmarkController');
const { toggleLike } = require('../controllers/videoLikeController');


router.get('/videos', auth, getVideos);

router.get( '/videos/mine', auth, getMyVideos);

router.post('/videos', auth, uploadRateLimit, (req, res) => {
  upload.single('video')(req, res, err => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res
            .status(400)
            .json({ error: '동영상 파일 크기는 최대 15MB까지 업로드 가능합니다.' });
        }
        return res.status(400).json({ error: err.message });
      }
      return res.status(500).json({ error: '파일 업로드 중 오류가 발생했습니다.' });
    }
    uploadVideo(req, res);
  });
});

router.put('/videos/:id/like', auth, toggleLike);

router.get('/videos/:id/comments', auth, getComments);
router.post('/videos/:id/comments', auth, postComment);

router.put('/videos/:id/bookmark', auth, toggleBookmark);
router.get('/bookmarks',          auth, getBookmarks);
router.put('/videos/:id/share', auth, incrementShare);
module.exports = router;