FROM nginx:alpine

COPY index.html /usr/share/nginx/html/index.html
COPY style.css /usr/share/nginx/html/style.css
COPY script.js /usr/share/nginx/html/script.js

COPY frontend/share.html /usr/share/nginx/html/share.html
COPY frontend/share.js /usr/share/nginx/html/share.js

EXPOSE 80
