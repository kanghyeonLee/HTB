const Video = require('../models/video');
const User = require('../models/user');
const VideoLike = require('../models/videoLike');
const VideoBookmark = require('../models/videoBookmark');

class VideoService {
  async getVideos(userId, search = '') {
    const whereClause = search 
      ? { intro: { [require('sequelize').Op.iLike]: `%${search}%` }, isPrivate: false }
      : { isPrivate: false };

    const videos = await Video.findAll({
      where: whereClause,
      include: [{ model: User, attributes: ['username', 'avatar'] }],
      order: [['createdAt', 'DESC']]
    });
    
    return Promise.all(videos.map(async (v) => {
      const [liked, bookmarked] = await Promise.all([
        VideoLike.findOne({ where: { userId, videoId: v.id } }),
        VideoBookmark.findOne({ where: { userId, videoId: v.id } })
      ]);

      return {
        id: v.id,
        intro: v.intro,
        url: `/hls/${v.id}/index.m3u8`,
        username: v.User.username,
        avatar: v.User.avatar ? `${v.User.avatar}` : null,
        likes: v.likes,
        comments: v.comments,
        shares: v.shares,
        liked: !!liked,
        bookmarked: !!bookmarked
      };
    }));
  }

  async getMyVideos(userId) {
    const videos = await Video.findAll({
      where: { userId },
      include: [{ model: User, attributes: ['username', 'avatar'] }],
      order: [['createdAt', 'DESC']]
    });
    
    return videos.map(v => ({
      id: v.id,
      intro: v.intro,
      url: `/hls/${v.id}/index.m3u8`,
      username: v.User.username,
      avatar: v.User.avatar ? `${v.User.avatar}` : null,
      likes: v.likes,
      comments: v.comments,
      shares: v.shares,
      isPrivate: v.isPrivate,
      liked: false,
      bookmarked: false
    }));
  }

  async uploadVideo(userId, intro, isPrivate, filename) {
    const video = await Video.create({
      intro,
      filename,
      userId,
      isPrivate: isPrivate === 'true'
    });

    return { message: '업로드 성공', videoId: video.id };
  }
}

module.exports = new VideoService();