FROM eclipse-temurin:17-jre

WORKDIR /usr/src/app

RUN ln -sf /usr/share/zoneinfo/Asia/Seoul /etc/localtime

COPY dist/extractservice/extractservice-0.0.1-SNAPSHOT.jar /usr/src/app/

RUN echo "cce2025{redacted_redacted_redacted}" > /flag && \
    chmod 444 /flag

RUN adduser extractservice
RUN mkdir /usr/src/upload
RUN chmod 755 -R /usr/src/upload
RUN chown extractservice:root -R /usr/src/upload
USER extractservice

EXPOSE 8080

CMD ["java", "-jar", "extractservice-0.0.1-SNAPSHOT.jar"]