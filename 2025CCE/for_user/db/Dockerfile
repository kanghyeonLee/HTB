FROM mariadb
ENV DEBIAN_FRONTEND=noninteractive

ENV MARIADB_ROOT_PASSWORD=redact
ENV MARIADB_USER=extractservice
ENV MARIADB_PASSWORD=redact
ENV MARIADB_DATABASE=extractservice
ENV TZ=Asia/Seoul

RUN ln -sf /usr/share/zoneinfo/Asia/Seoul /etc/localtime
COPY ./init.sql /docker-entrypoint-initdb.d/init.sql
RUN chmod 755 -R /docker-entrypoint-initdb.d

EXPOSE 3306