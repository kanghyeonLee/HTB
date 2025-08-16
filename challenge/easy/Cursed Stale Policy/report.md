1. 해킹 기법: 취약한 CSP정책 우회
2. 전반적인 웹구조
   - 두 개의 CSP 정책에 대해 평가할 수 있는 웹 사이트
     - 하나는 안전한거, 다른 하나는 악성
   - 봇을 통해 안전한 CSP 정책 상에서 JS 코드를 실행한다. 
3. 해킹 시나리오
   - bot.js에서 쿠키값에 flag를 저장한다. 
   - /callback endpoint에 JS 페이로드를 보내 flag를 탈취하려한다. (log에 )
   - 그러기 위해서는 웹서버에 적용되고 있는 CSP 살펴봐야함
   - CSP 정책
     - default-src 'self'
       - 지금 페이지(자신)와 같은 origin에서 온 resource만 허락
     - script-src 'self' 'nonce-5cfd9159861c73e095cbc1f6ef26cfd5';
       - 자신과 같은 origin에서만 특정 nonce값을 가진 script를 load할 수 있게 해준다.
       - nonce값이 고정되어있어 이를 그냥 쓰면 된다.
     - style-src 'self' 'unsafe-inline'
       - 기본적으로 같은 origin에서 온 것만 사용하게 하는데, inline style은 허용
   - 따라서 안전하지 않은 CSP 코드에 nonce값만 준다면 callback 엔드포인트에서 log를 기록하게 해주고, flag를 획득한다. 