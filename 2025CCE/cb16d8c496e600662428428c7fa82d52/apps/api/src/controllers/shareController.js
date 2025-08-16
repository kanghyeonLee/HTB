const Video = require('../models/video');

exports.incrementShare = async (req, res) => {
  const videoId = parseInt(req.params.id, 10);
  try {
    const video = await Video.findByPk(videoId);
    if (!video) return res.status(404).json({ error: 'Video not found' });

    video.shares += 1;
    await video.save();

    res.json({ shares: video.shares });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};
