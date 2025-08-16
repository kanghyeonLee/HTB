1. 해킹 기법: SQLi, EJS Code Execution, Regex Bypass
2. 전반적인 웹 구조
   - 두 개의 클릭 버튼이 있고, 클릭하면 pdf 형식으로 public report 파일이 다운로드됨. 
   - /download 엔드포인트에서 POST 방식으로 url 파라미터에 pdf로 변환할 url값을 넣을 수 있다. 
3. 해킹 시나리오
   - wkhtmltopdf 0.12.5 취약점
     - 서버사이드에서 렌더링하는데 SSRF와 LFI를 이용해 악용하는 것
   - 이 취약점을 통해 로컬 파일을 읽을 수 있음
   - JWT 토큰은 서명에있는 secret과 .env에 있는 파일에 secret으로 검증하기에 이 값을 알고 있어 admin 토큰을 가질 수 있다.
     - 이를 통해 /graphql 접근 가능
   - /graphql에 있는 getDataByName이 처리하는 방식중에 name값이 sqli 검증, 하지만 검증 과정이 정규표현식으로 검증하는데 개행문자를 통해 우회가능, 
   - 이 sqli를 이용하여 /app/views/errors/404.ejs라는 파일을 씀 (이 서버는 커스텀 에러페이지를 운영하고 만약 errors하위 파일에 해당하는 파일이 있다면 그 파일 실행)
     - UNION SELECT '<ejs_payload>',(컬럼수 맞춤) INTO OUTFILE '/app/views/errors/404.ejs'

   - 그 파일의 내용을 template injection을 통해 RCE 터트림/ 