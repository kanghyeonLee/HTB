const Video = require('../models/video');
const VideoLike = require('../models/videoLike');

exports.toggleLike = async (req, res) => {
  const videoId = parseInt(req.params.id, 10);
  const userId  = req.user.id;

  const video = await Video.findByPk(videoId);
  if (!video) return res.status(404).json({ error: 'Video not found' });

  const existing = await VideoLike.findOne({ where: { userId, videoId } });
  let liked;
  if (existing) {
    await existing.destroy();
    video.likes = Math.max(0, video.likes - 1);
    liked = false;
  } else {
    await VideoLike.create({ userId, videoId });
    video.likes = video.likes + 1;
    liked = true;
  }
  await video.save();

  res.json({ id: video.id, likes: video.likes, liked });
};