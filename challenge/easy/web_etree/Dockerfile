FROM python:3-alpine

# Install dependencies
RUN apk add --update --no-cache supervisor g++ gcc libxslt-dev
RUN python -m pip install --upgrade pip

# Setup app
RUN mkdir -p /app

# Add application
WORKDIR /app 
COPY challenge .

# Install python dependencies
RUN pip install -r requirements.txt

# Setup supervisor
COPY config/supervisord.conf /etc/supervisord.conf

# Expose the port flask is reachable on
EXPOSE 1337

# Start the flask application
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]