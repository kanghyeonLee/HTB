# 시간 관련 기능을 사용하기 위해 time 모듈을 가져옵니다.
import time

# 서버 응답을 저장할 딕셔너리(캐시)와 캐시의 유효 시간(TTL, Time To Live)을 정의합니다.
server_ret_cache = {}  # { resolver: (server_ret, timestamp) }
CACHE_TTL = 60  # 60초

# 특정 리졸버에 대한 캐시된 서버 응답을 가져오는 함수입니다.
def get_cached_server_ret(resolver):
    now = time.time()  # 현재 시간을 가져옵니다.

    # 해당 리졸버에 대한 캐시가 존재하는지 확인합니다.
    if resolver in server_ret_cache:
        # 캐시에서 응답과 타임스탬프를 가져옵니다.
        server_ret, timestamp = server_ret_cache[resolver]
        # 캐시가 유효 시간 내에 있는지 확인합니다.
        if now - timestamp < CACHE_TTL:
            # 유효하다면 캐시된 응답을 반환합니다.
            return server_ret
        else:
            # 유효 시간이 지났다면 캐시에서 해당 항목을 삭제합니다.
            del server_ret_cache[resolver]

    # 캐시가 없거나 만료되었다면 None을 반환합니다.
    return None

# 서버 응답을 캐시에 저장하는 함수입니다.
def cache_server_ret(resolver, server_ret):
    # 현재 시간과 함께 서버 응답을 딕셔너리에 저장합니다.
    server_ret_cache[resolver] = (server_ret, time.time())

