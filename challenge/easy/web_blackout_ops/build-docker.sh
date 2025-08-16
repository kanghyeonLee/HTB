docker build --platform linux/amd64 -t web_blackout_ops .
docker run --platform linux/amd64 -p 1337:1337 -it web_blackout_ops
