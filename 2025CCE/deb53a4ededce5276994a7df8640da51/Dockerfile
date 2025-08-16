FROM openjdk:17-jdk-slim

RUN apt-get update && \
    apt-get install -y maven nginx curl && \
    rm -rf /var/lib/apt/lists/*
    
COPY nginx.conf /etc/nginx/nginx.conf

WORKDIR /dev_app

COPY pom.xml .
COPY src ./src
COPY static ./static

RUN mvn clean package -DskipTests

WORKDIR /app

RUN mv /dev_app/target/entry-reservation-system-1.0.0.jar ./app.jar

RUN rm -rf /dev_app/target/

RUN echo '#!/bin/bash\n\
nginx\n\
java -jar app.jar' > /app/start.sh && \
chmod +x /app/start.sh

RUN mkdir /app/static
RUN ln -s /dev_app/static /app/static/img

EXPOSE 8080

ENTRYPOINT ["/app/start.sh"]
