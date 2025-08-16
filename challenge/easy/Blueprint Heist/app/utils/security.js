const URL = require("url").URL;

function detectSqli (query) {
    const pattern = /^.*[!#$%^&*()\-_=+{}\[\]\\|;:'\",.<>\/?]/ // ^은 문자열 시작, .*은 임의문자 0개 이상,[]문자 셋, 그 안에 특수문자들. 
    return pattern.test(query)
}

function checkInternal(req) {
    const address = req.socket.remoteAddress.replace(/^.*:/, '')
    return address === "127.0.0.1"
}

function isUrl(url) {
    try {
      new URL(url);
      return true;
    } catch (err) {
      return false;
    }
  };

module.exports = { detectSqli, checkInternal, isUrl }