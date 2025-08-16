FROM python:3.10-slim

ENV PYTHONUNBUFFERED=1 \
    FLASK_APP=app.py \
    FLASK_ENV=development

WORKDIR /prob
COPY dist/ /prob

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      build-essential \
      wget \
      autoconf \
      automake \
      libtool \
      pkg-config \
      libjpeg-dev \
      libpng-dev \
      vim \
      netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

RUN pip install -r requirements.txt --force-reinstall --no-cache-dir

RUN echo "cce2025{redactredactredactredact}" > /flag && \
    chmod 444 /flag

RUN adduser cce2025
RUN chown -R cce2025:cce2025 /prob
USER cce2025

EXPOSE 5000
CMD ["flask", "run", "--host=0.0.0.0"]
