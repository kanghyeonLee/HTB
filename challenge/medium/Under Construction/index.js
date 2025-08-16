const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const nunjucks = require('nunjucks');

app.use(bodyParser.urlencoded({ extended: false })); // 요청 body나 form의 값을 단순한 키값으로 받음
app.use(cookieParser());

nunjucks.configure('views', { // 템플릿 파일 경로
    autoescape: true, // html escape -> SSTI 시도가 가능할까?
    express: app  // 이걸 통해서 렌더링할때 Nunjucks가 처리함. 
});
app.set('views','./views');

app.use(routes);

app.all('*', (req, res) => {
    return res.status(404).send('404 page not found');
});

app.listen(1337, () => console.log('Listening on port 1337'));