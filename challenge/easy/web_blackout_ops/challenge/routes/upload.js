const express = require('express');
const path = require('path');
const fs = require('fs');
const { Busboy } = require('@fastify/busboy'); // multipart/form-data형식의 데이터를 파싱하기 위해 특별히 만들어진 라이브러리 
const db = require('../db/database');

const router = express.Router();

router.use((req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/');
  }
  if (!req.session.user.verified) {
    return res.status(403).send("User is not verified to upload files.");
  }
  next();
});

router.post('/', (req, res) => {
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }

  const bb = new Busboy({ headers: req.headers });
  
  bb.on('file', (fieldname, file, filename) => {
    const saveTo = path.join(uploadsDir, filename);
    const writeStream = fs.createWriteStream(saveTo);
    
    let fileSize = 0;
    file.on('data', (data) => {
      fileSize += data.length;
    });
    
    file.on('end', () => {
      const uploadDate = new Date().toISOString();
      db.run(
        'INSERT INTO uploads (filename, size, uploadDate, uploadedBy) VALUES (?, ?, ?, ?)',
        [filename, fileSize, uploadDate, req.session.user.id],
        (err) => {
          if (err) console.error("Error saving upload metadata", err);
        }
      );
    });
    
    file.pipe(writeStream);
  });
  
  bb.on('finish', () => {
    console.log('Upload complete');
    res.status(200).send("Upload complete");
  });
  
  req.pipe(bb);
});

module.exports = router;
