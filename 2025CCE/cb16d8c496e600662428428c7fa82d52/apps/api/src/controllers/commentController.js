const Comment = require('../models/comment');
const User    = require('../models/user');
const Video   = require('../models/video');

exports.getComments = async (req, res) => {
  const videoId = parseInt(req.params.id, 10);
  try {
    const video = await Video.findByPk(videoId);
    if (!video) return res.status(404).json({ error: 'Video not found' });

    const comments = await Comment.findAll({
      where: { videoId },
      include: [{ 
        model: User, 
        attributes: ['username', 'avatar'] 
      }],
      order: [['createdAt', 'ASC']]
    });

    res.json(comments.map(c => ({
      id:        c.id,
      content:   c.content,
      username:  c.User.username,
      avatar:    c.User.avatar,
      createdAt: c.createdAt
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.postComment = async (req, res) => {
  const videoId = parseInt(req.params.id, 10);
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: '댓글 내용을 입력하세요.' });
  }

  try {
    const video = await Video.findByPk(videoId);
    if (!video) return res.status(404).json({ error: 'Video not found' });

    const comment = await Comment.create({
      content,
      userId:  req.user.id,
      videoId
    });

    video.comments += 1;
    await video.save();

    const populated = await Comment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['username', 'avatar'] }]
    });

    res.status(201).json({
      id:        populated.id,
      content:   populated.content,
      username:  populated.User.username,
      avatar:    populated.User.avatar,
      createdAt: populated.createdAt,
      comments:  video.comments
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};
