FROM python:3.13.3-slim-bookworm

RUN apt update && apt install -y python3 python3-pip netcat-traditional dnsutils \
    && pip3 install flask \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY ./code /app

ENV FLAG "wwf{flag}"

RUN useradd -m web

# Root owns /app and files, only root can read/write/execute
RUN chown -R root:root /app \
    && chmod -R 700 /app

# Use root user to run the app (default user)
USER root

EXPOSE 5000

ENTRYPOINT ["python3", "app.py"]
