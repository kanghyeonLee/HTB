# dnspython 라이브러리에서 필요한 모듈들을 가져옵니다.
import dns.name
import dns.query
import dns.dnssec
import dns.message
import dns.rdatatype

# DNS 쿼리에 사용할 포트와 타임아웃을 정의합니다.
PORT = 53
TIMEOUT = 3

# 주어진 DNS 응답 필드가 RRSIG(Resource Record Signature) 타입인지 확인하는 함수입니다.
def is_rrsig_field(answer):
    return answer.rdtype == dns.rdatatype.RRSIG

# 특정 도메인의 DNSKEY 레코드를 가져오는 함수입니다.
def fetch_dnskey(domain, resolver):
    # DNSKEY 쿼리를 생성합니다. want_dnssec=True로 DNSSEC 관련 정보를 요청합니다.
    request = dns.message.make_query(domain, dns.rdatatype.DNSKEY, want_dnssec=True)
    # UDP를 사용하여 지정된 리졸버로 쿼리를 보냅니다.
    response = dns.query.udp(request, resolver, port=PORT, timeout=TIMEOUT)

    # 응답 코드가 0(성공)이 아니면 예외를 발생시킵니다.
    if response.rcode() != 0:
        raise RuntimeError(f"DNSKEY query failed with rcode: {response.rcode()}")

    dnskey_rrset = None
    dnskey_rrsig = None

    # 응답의 answer 섹션을 순회하며 DNSKEY와 그에 대한 RRSIG를 찾습니다.
    for rrset in response.answer:
        if rrset.rdtype == dns.rdatatype.DNSKEY:
            dnskey_rrset = rrset
        elif rrset.rdtype == dns.rdatatype.RRSIG and rrset.covers == dns.rdatatype.DNSKEY:
            dnskey_rrsig = rrset

    # DNSKEY 또는 RRSIG를 찾지 못하면 예외를 발생시킵니다.
    if not dnskey_rrset or not dnskey_rrsig:
        raise RuntimeError("Missing DNSKEY or RRSIG(DNSKEY) in answer.")

    return dnskey_rrset, dnskey_rrsig

# 가져온 DNSKEY 레코드를 검증하는 함수입니다.
def validate_dnskeys(domain, dnskey_rrset, dnskey_rrsig):
    # 도메인 이름을 키로, DNSKEY RRset을 값으로 하는 딕셔너리를 생성합니다.
    keys = {dns.name.from_text(domain): dnskey_rrset}
    # dns.dnssec.validate 함수를 사용하여 DNSKEY RRset을 RRSIG로 검증합니다.
    dns.dnssec.validate(dnskey_rrset, dnskey_rrsig, keys)
    return keys

# 특정 서브도메인의 A 레코드(IP 주소)를 가져오는 함수입니다.
def fetch_a_record(subdomain, resolver):
    # A 레코드 쿼리를 생성합니다. 역시 DNSSEC 정보를 요청합니다.
    request = dns.message.make_query(subdomain, dns.rdatatype.A, want_dnssec=True)
    response = dns.query.udp(request, resolver, port=PORT, timeout=TIMEOUT)

    # 응답 코드가 0이 아니면 예외를 발생시킵니다.
    if response.rcode() != 0:
        raise RuntimeError(f"A record query failed with rcode: {response.rcode()}")

    # 응답의 answer 섹션을 반환합니다.
    return response.answer

# DNS 응답(A 레코드 등)을 검증하는 함수입니다.
def validate_response(answer_section, subdomain, keys):
    status = "SECURE"  # 초기 상태를 "SECURE"로 설정합니다.
    did_validate = False # 검증 성공 여부를 추적하는 플래그입니다.

    # answer 섹션의 각 RRset에 대해 반복합니다.
    for rrset in answer_section:
        # RRSIG 필드는 건너뜁니다.
        if is_rrsig_field(rrset):
            continue

        rrsig = None
        # 해당 RRset을 커버하는 RRSIG를 찾습니다.
        for possible_rrsig in answer_section:
            if (possible_rrsig.rdtype == dns.rdatatype.RRSIG and
                possible_rrsig.covers == rrset.rdtype and
                possible_rrsig.name == rrset.name):
                rrsig = possible_rrsig
                break

        # RRSIG를 찾았다면 검증을 시도합니다.
        if rrsig:
            try:
                # RRset의 이름이 요청한 서브도메인과 일치하는지 확인합니다.
                assert str(rrset.name) == subdomain
                # dns.dnssec.validate를 사용하여 RRset을 검증합니다.
                dns.dnssec.validate(rrset, rrsig, keys)
                did_validate = True # 검증 성공
            except:
                # 검증에 실패하면 상태를 "BOGUS"로 변경합니다.
                status = "BOGUS"
    
    # 한 번이라도 유효성 검사를 통과하지 못했다면 실패(False)를 반환합니다.
    if not did_validate:
        return False
    
    # 최종 검증 상태("SECURE" 또는 "BOGUS")를 반환합니다.
    return status
