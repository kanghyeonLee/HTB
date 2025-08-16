const Video = require('../models/video');
const VideoBookmark = require('../models/videoBookmark');

exports.toggleBookmark = async (req, res) => {
  const userId  = req.user.id;
  const videoId = +req.params.id;
  const video   = await Video.findByPk(videoId);
  if (!video) return res.status(404).json({ error: 'Video not found' });

  const exists = await VideoBookmark.findOne({ where:{ userId, videoId } });
  if (exists) {
    await exists.destroy();
    video.shares = video.shares;
    await video.save();
    return res.json({ bookmarked: false });
  } else {
    await VideoBookmark.create({ userId, videoId });
    return res.json({ bookmarked: true });
  }
};

exports.getBookmarks = async (req, res) => {
  const userId = req.user.id;
  const bms = await VideoBookmark.findAll({
    where: { userId },
    include: [{
      model: Video,
      include: [{ model: require('../models/user'), attributes:['username','avatar'] }]
    }]
  });
  const result = bms.map(b => {
    const v = b.Video;
    return {
      id:       v.id,
      intro:    v.intro,
      url:      `/hls/${v.id}/index.m3u8`,
      username: v.User.username,
      avatar:   v.User.avatar ? `${v.User.avatar}` : null,
      likes:    v.likes,
      comments: v.comments,
      shares:   v.shares,
      bookmarked: true
    };
  });
  res.json(result);
};
