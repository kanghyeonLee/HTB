## Bypass 2FA

- Direct Endpoint Access

2FA를 성공적으로 통과했을 때 나오는 페이지의 URL을 직접 입력한다. 
안된다면 요청의 Referrer 헤더를 조작하여 인증을 우회하여 접근할 수 있다. 

- Token Reuse

이전에 썼던 token이 여기서도 유효할 수 있다.

- Utilization of Unused Tokens

다른 계정의 토큰을 가져와 인증우회에 시도해본다.

- Exposure of Token

웹 애플리케이션 응답에 토큰이 포함되어있는지 확인해본다.

- Vertification Link Exploitation

계정 생성에서 발생하는 이메일 인증 link를 사용해 2FA 없이 프로필에 접근할 수 있다. 

- Session Manipulation

공격자는 자신의 계정과 피해자의 계정으로 동시에 로그인 과정을 시작하고 자신의 계정에 대한 2FA를 완료하지만 다음 단계로 넘어가지 않고 대기하여 피해자의 계정으로 다음 단계에 접근을 시도. 

- Password Reset Mechanism

패스워드 재설정 링크가 사용후에도 무효화되지 않고 재사용 가능하며 패스워드를 재설정하자마자 로그인 절차없이 자동으로 로그인이 된다면 우회가능.

- OAuth Platform Compromise

OAuth는 사용자가 구글이나 페이스북 계정으로 다른 웹사이트에서 로그인할 수 있게 해주는 표준이다. 이 플랫폼에서 사용자의 계정을 탈취하면 2FA를 우회할 수 있다. 

- Brute Force
- Race Condition
- CSRF/Clickjacking 취약점
- Remember Me Feature Exploits
  - Predictable Cookie Values
  - IP address Impersonation: X-Forwarded-For을 통해 피해자의 IP주소를 위장하면 IP 주소 기반의 접근 제한을 우회할 수 있다. 