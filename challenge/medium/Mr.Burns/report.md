## 과정

CheckTor.php에서 strpos 구문이 만약 내 아이피 주소가 clearnet이라면 무조건 false가 되므로 뚫을 수 있음.

MinerController.php에서 include함수로 유저 input값을 포함하게 해 injection 유발 가능

## php info

--disable-all : php 컴파일힐 때 모든 확장을 비활성화하고 최소한의 필수기능만 포함
disable_functions: system()같은 함수 실행을 막는 것
open_basedir: 파일시스템 접근을 화이트리스트 형식으로 제한

## Session file trigger

기본적인 session 파일은 /var/lib/php5나 /var/lib/php/session에 위치 (OS마다 다름). 근데 만약 php.ini에서 session.save_path가 설정되어있지 않다면 TMP 변수값에 있는 디렉터리로 저장이됨. 

그래서 여기서는 PHP_SESSION_UPLOAD_PROGRESS에 페이로들을 설정하고 Cookie는 PHPSESSID=variable같은걸로 해서 세션파일을 Pollution해주고 miner엔드포인트에서 include함수를 악용화해서 심어놓은 페이로드가 뜨게끔 해줌. (php injection)

근데 여기서 php 보안옵션으로 함수 실행이 제한되어있고 open_basedir이 있으므로 PHP-FPM에 SSRF시도. 

이는 php-fpm의 환경설정을 바꿔 우리가 만든 so파일을 불러오도록 하고 그 so에는 flag를 읽을 수 있는 코드가 있음. 이를 session에 저장하고 /miner를 통해 환경변수를 불러일으키고 /flag엔드포인트에 HTB가 불러와지는지 확인.