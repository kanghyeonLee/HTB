// app.js
const express = require('express');
const path = require('path');
const session = require('express-session');
const cors = require('cors');
const bodyParser = require('body-parser');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const nunjucks = require('nunjucks');

const pagesRouter = require('./routes/pages');
const uploadRouter = require('./routes/upload');
const { typeDefs } = require('./graphql/schema');
const { resolvers } = require('./graphql/resolvers');
const { createContext } = require('./graphql/context');

const app = express(); // node.js에서 동작하는 웹 애플리케이션 프레임워크, 미들웨어 및 라우팅 기능 제공  
const port = 3000;

app.use(session({
  secret: 'your-secret-key', // 세션 암호화 키
  resave: false, // 변경 없을때 세션 저장 안함 
  saveUninitialized: false, // 초기화되지 않은 세션 저장안함 
}));

app.use(express.json()); // 요청 본문이 JSON일때 자동으로 파싱하여 req.body에 담아줌
app.use(express.urlencoded({ extended: true })); //<form>에서 전송된 데이터를 파싱. extended가 참일때 중첩된 객체 지원, 요청 body에 중첩된 구조로 파싱 가능  
app.use(express.static(path.join(__dirname, 'static'))); // /some.js으로 하면 static/some.js로 제공 
app.use('/files', express.static(path.join(__dirname, 'uploads'))); // 실제 파일 경로 uploads/example.png를 http://localhost:3000/files/example.png로 접근 가능하게 함 

app.use('/', pagesRouter); // 기본 루트에 대해 pagesRouter 모듈에서 정의한 라우터 사용
app.use('/upload', uploadRouter); 

nunjucks.configure('views', { // nonjucks는 템플릿 엔진, 템플릿 파일의 폴더 경로는 views/ 하위에 위치한 파일들 렌더링할 수 있도록 설정 
  autoescape: true, // xss방지를 위해 HTML 특수문자 자동 escape
  express: app, 
  watch: true, // 템플릿 파일이 바뀌면 자동 렌더링 
});

// GraphQL은 페이스북이 개발한 API 쿼리 언어, 필요한 데이터만 요청할 수 있는 특징 

const server = new ApolloServer({ // GraphQL 처리 전용 서버 생성 
  typeDefs, // GraphQL 타입 정의
  resolvers, // 실제 데이터를 반환하는 함수 모음 
});

(async () => {
  await server.start();
  
  app.use('/graphql', // GraphQL 요청을 받을 URL 경로 
    cors(), // Cross Origin Resource Sharing, 다른 도메인에 있는 리소스에 접근하는 걸 방지 
    bodyParser.json(), 
    expressMiddleware(server, {
      context: async ({ req, res }) => createContext({ req, res }),
    })
  );

  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
    console.log(`GraphQL endpoint at http://localhost:${port}/graphql`);
  });
})();
