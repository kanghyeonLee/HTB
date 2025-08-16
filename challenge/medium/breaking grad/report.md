## 과정

결국엔 이 문제는 prototype pollution 취약점이 있는데 flag는 파일에 저장되어있고 그것을 코드 실행으로 조회하는 방법을 떠올렸다.

그렇다면 prototype pollution으로 코드 실행을 할 수 있어야하는데 그것은 
root 객체 속성에 env값을 조작하는 것이다. 프로세스는 /proc/self/environ에 환경변수가 저장되어있다. 이 env에 값을 추가하여 environ에 값을 추가하고 그것을 NODE_OPTIONS:--require /proc/self/environ으로 실행시키면 env에 저장되었던 페이로드가 실행된다. 