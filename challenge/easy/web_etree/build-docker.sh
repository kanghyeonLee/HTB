#!/bin/bash
docker build --tag=web_etree .
docker run -p 1337:1337 --rm --name=web_etree -it web_etree