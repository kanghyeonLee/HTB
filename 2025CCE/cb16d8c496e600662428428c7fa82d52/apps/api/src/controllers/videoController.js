const fs = require('fs');
const path = require('path');
const { spawnSync, spawn } = require('child_process');
const Video = require('../models/video');
const User = require('../models/user');
const VideoLike = require('../models/videoLike');
const VideoBookmark = require('../models/videoBookmark');
const { Op }   = require('sequelize');

function getProtocols() {
  const { stdout, error } = spawnSync('ffmpeg', ['-protocols']);
  if (error) {
    throw error;
  }
  return stdout
    .toString()
    .split('\n')
    .slice(2)
    .map(line => line.trim().split(/\s+/)[0])
    .filter(proto => proto && proto !== 'concat')
    .join(',');
}

const PROTOS = getProtocols();

exports.getVideos = async (req, res) => {
  try {
    const { search } = req.query;
    const where = { isPrivate: false };
    if (search) where.intro = { [Op.like]: `%${search}%` };

    const videos = await Video.findAll({
       where,
       include: [
        { model: User, attributes: ['username','avatar'] },
        { model: VideoLike, where: { userId: req.user.id }, required: false },
        { model: VideoBookmark, where: { userId: req.user.id }, required: false }
      ],
      order: [['likes', 'DESC']]
    });
    const result = videos.map(v => ({
      id: v.id,
      intro: v.intro,
      url: `/hls/${v.id}/index.m3u8`,
      username: v.User.username,
      avatar:   v.User.avatar
        ? `${v.User.avatar}`
        : null,
      likes: v.likes,
      comments: v.comments,
      shares: v.shares,
      liked: v.VideoLikes.length > 0,
      bookmarked:  v.VideoBookmarks?.length>0
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.getMyVideos = async (req, res) => {
  try {
    const videos = await Video.findAll({
      where: { userId: req.user.id },
      include: [
        { model: User, attributes: ['username','avatar'] },
        { model: VideoLike,     where: { userId: req.user.id }, required: false },
        { model: VideoBookmark, where: { userId: req.user.id }, required: false }
      ]
    });
    res.json(videos.map(v => ({
      id:         v.id,
      intro:      v.intro,
      url:        `/hls/${v.id}/index.m3u8`,
      username:   v.User.username,
      avatar:     v.User.avatar ? `${v.User.avatar}` : null,
      likes:      v.likes,
      comments:   v.comments,
      shares:     v.shares,
      liked:      v.VideoLikes.length>0,
      bookmarked: v.VideoBookmarks.length>0,
      isPrivate:  v.isPrivate
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.uploadVideo = async (req, res) => {
  const { intro, isPrivate } = req.body;
  const videoFile = req.file;
  const uploadsDir = path.join(__dirname, '..', 'uploads');

  if (!intro)  
    return res.status(400).json({ error: '동영상 한줄 소개가 필요합니다.' });
  if (!videoFile) 
    return res.status(400).json({ error: '비디오 파일을 업로드하세요.' });

  const inputPath = path.join(uploadsDir, videoFile.filename);
  let fileContent;
  try {
    fileContent = fs.readFileSync(inputPath, { encoding: 'utf8' });
  } catch (e) {
    console.error('파일 읽기 실패', e);
    fs.unlinkSync(inputPath);
    return res.status(400).json({ error: '파일을 처리할 수 없습니다.' });
  }
  if (fileContent.includes('file') || fileContent.includes('subfile') || fileContent.includes('http') || fileContent.includes('https')) {
    fs.unlinkSync(inputPath);
    return res.status(400).json({ error: '잘못된 파일 내용이 포함되어 있습니다.' });
  }

  let record;
  try {
    record = await Video.create({
      intro,
      url: videoFile.filename,
      isPrivate: isPrivate === 'true',
      likes: 0,
      comments: 0,
      shares: 0,
      userId: req.user.id
    });
  } catch (err) {
    console.error(err);
    fs.unlinkSync(inputPath);
    return res.status(500).json({ error: '서버 오류' });
  }

  const hlsDir = path.join(uploadsDir, 'hls', String(record.id));
  fs.mkdirSync(hlsDir, { recursive: true });

  const outputPath = path.join(hlsDir, 'index.m3u8');
  const ffmpeg = spawn('ffmpeg', [
    '-protocol_whitelist', PROTOS,
    '-i', inputPath,
    '-map','0:v:0','-map','0:a:0',
    '-c:v','libx264','-preset','ultrafast','-crf','23','-threads','0',
    '-vf', 'crop=floor(iw/2)*2:floor(ih/2)*2,format=yuv420p',
    '-g','300','-x264-params','scenecut=0',
    '-c:a','copy',
    '-start_number','0',
    '-hls_time','10',
    '-hls_list_size','0',
    '-hls_flags','independent_segments',
    '-hls_segment_filename', path.join(hlsDir,'segment_%03d.ts'),
    outputPath
  ]);

  const timeout = setTimeout(() => {
    console.error('ffmpeg conversion timed out, killing process');
    ffmpeg.kill('SIGKILL');
  }, 15000);

  ffmpeg.stderr.on('data', data => {
    console.error(`ffmpeg stderr: ${data}`);
  });

  ffmpeg.on('close', async code => {
    clearTimeout(timeout);

    if (code !== 0) {
      console.error(`ffmpeg exited with code ${code}`);
      try { fs.unlinkSync(inputPath); } catch {}
      try { fs.rmSync(hlsDir, { recursive: true, force: true }); } catch {}
      try { await record.destroy(); } catch {}
      return res.status(500).json({ error: '업로드를 실패했습니다.' });
    }

    try {
      fs.unlinkSync(inputPath);
    } catch (err) {
      console.error('원본 업로드 파일 삭제 실패', err);
    }

    const base        = `${req.protocol}://${req.get('host')}`;
    const playlistUrl = `/hls/${record.id}/index.m3u8`;
    res.json({
      id:       record.id,
      intro:    record.intro,
      playlistUrl,
      likes:    record.likes,
      comments: record.comments,
      shares:   record.shares
    });
  });
};

