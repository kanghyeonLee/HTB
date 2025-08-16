import re

def safe_domain_check(domain):
    """현재 사용되는 도메인 검증 함수"""
    is_safe = re.search(r'^([a-z]+.)?[a-z\d\- ]+(\.(com|org|net|sa)){1,2}', domain)
    return is_safe.group(0) if is_safe else None



successful_payload = "a;env -i namegoogle.comasdasd"
result = safe_domain_check(successful_payload.lower())
print(result) 