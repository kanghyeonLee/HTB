# 필요한 라이브러리들을 가져옵니다.
import requests  # HTTP 요청을 보내기 위한 라이브러리
import ipaddress  # IP 주소를 다루기 위한 라이브러리

# 로컬 캐시 및 DNS 관련 함수들을 가져옵니다.
from cache import cache_server_ret, get_cached_server_ret
from dnslib import fetch_a_record, fetch_dnskey, is_rrsig_field, validate_dnskeys, validate_response
from urllib.parse import urlparse  # URL을 파싱하기 위한 라이브러리

# Flask 웹 프레임워크 관련 모듈들을 가져옵니다.
from flask import Flask, render_template, request

# Flask 앱을 생성합니다.
app = Flask(__name__)

# DNS 응답에서 실제 도메인 정보를 추출하는 함수입니다.
def get_domain_answer(answers):
    entry = None
    # 여러 개의 응답(answer) 중에서
    for answer in answers:
        # RRSIG 필드(DNSSEC 서명 정보)는 건너뜁니다.
        if is_rrsig_field(answer):
            continue
        # 실제 A 레코드와 같은 정보를 entry에 저장하고 반복을 멈춥니다.
        entry = answer
        break
    # 유효한 정보가 없으면 None을 반환합니다.
    if not entry:
        return None
    return entry

# DNSSEC를 사용하여 도메인의 IP 주소를 조회하는 함수입니다.
def lookup_ip(domain, subdomain, resolver):
    # 1. 도메인의 DNSKEY와 관련 RRSIG를 가져옵니다.
    dnskey_rrset, dnskey_rrsig = fetch_dnskey(domain, resolver)
    # 2. 가져온 DNSKEY를 검증합니다.
    keys = validate_dnskeys(domain, dnskey_rrset, dnskey_rrsig)

    # 3. 서브도메인의 A 레코드를 가져옵니다.
    answer_section = fetch_a_record(subdomain, resolver)
    # 4. A 레코드 응답을 검증합니다.
    status = validate_response(answer_section, subdomain, keys)

    # 5. 검증 상태가 'SECURE'인 경우에만 IP를 반환합니다.
    if status == 'SECURE':
        entry = get_domain_answer(answer_section)
        if not entry:
            return None
        
        # 응답 텍스트를 파싱하여 IP 주소를 추출합니다.
        # 예: `ctf.graa.nl. 13741 IN A 172.28.1.12`
        data = entry.to_text().split()

        domain_answer = data[0]
        # 응답의 도메인 이름이 요청한 서브도메인과 일치하는지 확인합니다.
        if domain_answer != subdomain:
            return None
        
        ip_answer = data[4]
        return ip_answer
    else:
        # 검증에 실패하면 None을 반환합니다.
        return None

# 주어진 IP가 허용된 로컬 네트워크 대역에 속하는지 확인하는 함수입니다. (SSRF 방지)
def is_valid_local_ip(ip):
    try:
        ip_obj = ipaddress.ip_address(ip)
        # 172.28.1.0/24 네트워크에 속하는지 확인합니다.
        network = ipaddress.ip_network("172.28.1.0/24")
        return ip_obj in network
    except:
        # 유효하지 않은 IP 형식이면 False를 반환합니다.
        return False

# 메인 페이지 라우트입니다. GET과 POST 요청을 모두 처리합니다.
@app.route("/", methods=["GET", "POST"])
def index():
    server_ret = None

    # POST 요청일 경우 (사용자가 버튼을 눌렀을 때)
    if request.method == "POST":
        server_ret = "Something went wrong" # 기본 오류 메시지
        try:
            # 폼에서 resolver 주소를 가져옵니다. 없으면 '8.8.8.8'을 기본값으로 사용합니다.
            resolver = request.form.get("resolver", "8.8.8.8")
            resolver = str(ipaddress.ip_address(resolver)) # 유효한 IP 주소인지 확인

            # 조회할 도메인과 서브도메인을 설정합니다.
            domain = "graa.nl."
            subdomain = "ctf.graa.nl."
            
            # 캐시된 결과가 있는지 확인합니다.
            cached = get_cached_server_ret(resolver)
            if cached is not None:
                # 캐시된 결과가 있으면 바로 렌더링합니다.
                return render_template("check.html", server_ret=cached)
            
            # DNSSEC 조회를 통해 IP를 가져옵니다.
            ip = lookup_ip(domain, subdomain, resolver)
            if ip:
                # IP를 기반으로 상태 확인 URL을 만듭니다.
                url = f"http://{ip}:5000/status"

                # URL의 호스트네임(IP)이 허용된 로컬 IP인지 확인합니다.
                if is_valid_local_ip(urlparse(url).hostname):
                    # 해당 URL로 GET 요청을 보내고 응답 텍스트를 저장합니다.
                    res = requests.get(url)
                    server_ret = res.text

            # 응답에 'flag'가 포함되어 있지 않은 경우에만 결과를 캐시합니다.
            if 'flag' not in server_ret:
                cache_server_ret(resolver, server_ret)

        except:
            # 예외 발생 시 아무것도 하지 않고 넘어갑니다.
            pass

    # 최종 결과를 HTML 템플릿에 담아 렌더링합니다.
    return render_template("check.html", server_ret=server_ret)

