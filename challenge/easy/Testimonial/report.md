1. 해킹 기법
2. 해킹 시나리오
   - air 설정에 tpl,tmpl,templ,html관련된 파일이 수정되면 rebuild를 하게끔 설정이 되어있다.
   - 클라이언트 상에서는 bad character 필터가 적용이 되어있어 templ 파일 수정이 가능하지 못하다. 하지만 서버에는 그런 처리가 없다. 
   - 따라서 GRPC을 이용해 악성페이로드가 담긴 templ을 짜고 그 파일을 Customer는 ../../view/home/index.templ로 Testimonial은 악성 내용을 담고 요청을 보낸다.
   - air가 변경된 index.templ을 감지하고 리로드 시킨다. 
   - / 접속시 렌더링되어 템플릿 코드가 실행되고 flag 탈취
   - GRPC Client를 만드는 과정
     - 먼저 grpcurl을 이용하여 수행할 수도 있지만 argument을 전할때 bad character을 escaping하는게 복잡하니 직접 GRPC Client 환경을 구축
     - 먼저 새로운 디렉토리를 만들고 go mod init client를 통해 golang 패키리를 새롭게 시작한다.
     - 챌린지에 있는 코드중 client의 디렉터리과 pb디렉토리(.proto가 있는데 이는 바로 서버와 클라이언트가 공통으로 사용할 서비스 및 메시지 타입이 정의된 파일임. 이를 바탕으로 Stub 코드를 자동으로 생성)를 복사한다. (client.go 아이피 관련 내용 수정)
     - main.go를 client.go에 있는 내용을 참조하여 만들고 악성페이로드를 넘기게끔 로직을 짠다.
     - go run main.go을 하여 위에 있는 해킹을 시도한다. 