1. 해킹 기법: CRLFi, SQIi
2. 해킹 시나리오
   - nim 1.2.6이하 버전은 CRLF에 취약함
   - user-agent에 CRLF injection과 SQLi가 들어간 페이로드를 json 형식에 맞춰 요청을 보냄. (UNION할떄 칼럼수는 main.go에서 확인가능)
   - 그러면 서버는 사용자가 있다고 판단하고 로그인하게 해줌
