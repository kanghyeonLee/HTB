1. 해킹 기법: SSRF
2. 해킹 시나리오
   - 먼저 /product 엔드포인트에서는 manualUrl 값이 내부 서버로 명시되어있지 않다면 url에 해당하는 파일을 /opt/manualFiles/에 저장하는 것이다. 
   - /home 엔드포인트는 flag를 포함시키는데, user의 role이 admin일때만 보인다. 
   - /addAdmin 엔드포인트는 일반 유저의 역할을 admin으로 만들어준다. 하지만 여기는 localhost만 접근이 가능하다.
   - black list에 없는 우회할 수 있는 로컬호스트를 사용한다.
     - blocked_host = ["127.0.0.1", "localhost", "0.0.0.0"] 
     - 0:1337로 우회가 가능함. 