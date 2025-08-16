const userUploadTimes = new Map();

const UPLOAD_INTERVAL = 60 * 1000; 

const uploadRateLimit = (req, res, next) => {
  const userId = req.user.id;
  const now = Date.now();

  const lastUploadTime = userUploadTimes.get(userId);

  if (lastUploadTime && (now - lastUploadTime) < UPLOAD_INTERVAL) {
    const remainingTime = Math.ceil((UPLOAD_INTERVAL - (now - lastUploadTime)) / 1000);
    return res.status(429).json({
      error: `업로드는 1분에 한 번만 가능합니다. ${remainingTime}초 후에 다시 시도해주세요.`,
      remainingTime
    });
  }

  userUploadTimes.set(userId, now);

  setTimeout(() => {
    userUploadTimes.delete(userId);
  }, UPLOAD_INTERVAL + 1000);

  next();
};

module.exports = uploadRateLimit;