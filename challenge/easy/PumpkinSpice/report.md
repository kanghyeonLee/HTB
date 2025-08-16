1. 해킹 기법: XSS
2. 해킹 시나리오
   - bot은 selenium을 통해 /addresses 엔드포인트를 get으로 요청하고 종료된다.
   - 하지만 addresses엔드포인트는 localhost만 접속가능
   - /add/address는 address에 있는 주소를 더하고 봇 실행함
   - /api/stats 또한 로컬호스트에서만 실행되며 command 값을 통해 코드 실행
   - 여기서 /add/address의 address에다가 xss 페이로드 삽입 가능
   - xss페이로드는 /api/stats의 command값을 이용하여 flag탈취. (봇이 방문하기에) 