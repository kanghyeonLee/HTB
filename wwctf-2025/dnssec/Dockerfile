FROM python:3.13.3-slim-bookworm

RUN apt-get update \
 && apt-get upgrade -y \
 && rm -rf /var/lib/apt/lists/*

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

COPY . .
RUN pip install --upgrade pip && pip install --upgrade --no-cache-dir -r requirements.txt
 
USER nobody

EXPOSE 5000
ENTRYPOINT sh -c 'exec gunicorn --workers "${GUNICORN_WORKERS}" --bind 0.0.0.0:5000 app:app'

