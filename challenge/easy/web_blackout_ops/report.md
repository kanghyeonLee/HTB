1. 해킹 기법 : SVG Stored XSS, File upload Vulnerability
2. 전반적인 웹 구조
   - 회원가입으로 계정을 생성하고 로그인을 할 수 있음
   - 그냥 이렇게만 하면 verified가 안된 상태로 되어있음
   - inviteCode를 찾아 verified를 활성화해야함
   - png,jpg,gif파일을 업로드하는 기능이 있음
   - dashboard에는 report할 수 있는 기능이 있는데, url을 입력받아 bot이 이 url을 어드민 계정으로 방문 
3. 취약점 분석
   - 먼저 verified를 활성화하기 위해 inviteCode를 찾아야하는데, GraphQL을 사용한다는 정보와 /graphql에서 POST방식으로 해당 api를 처리한다는 점을 이용하여 데이터 조회
   - 활성화시킨 다음 파일 업로드를 조작할 수 있는 취약점을 이용. 
     - 먼저 Busboy는 multipart/form-data를 손쉽게 다룰 수 있게 해주는 node.js 모듈. 
     - 이를 활용하여 데이터 타입을 그렇게 바꿔주고 body에서 filename을 조작. 
     - Lua validator(nginx)는 filename=의 값으로 검정하고 통과가 되면 Busboy(Node.js)는 filename*를 최종파일 이름으로 해석함 -> 파싱 특이점 
     - 그니까 OpenResty는 WAF처럼 필터링만 거치고 실제 데이터 저장은 BusBoy에서 이루어짐
   - 이를 통해 svg파일로 xss 페이로드를 작성해주고 업로드 해줌. (webhook 사용)
   -  dashboard에 있는 url을 업로드된 파일 경로로 해주고 submit, 이때 url은 local주소로 바꿔줘야함. bot이 방문하기에 


##
- fastify, svg