# Dockerfile — Hafız Sarayı: statik site + nginx (Coolify için)
# 1) 114 surenin TR/EN verisini quran-json paketinden çıkar
FROM node:20-alpine AS data
WORKDIR /w
RUN npm pack quran-json@3.1.2 --silent >/dev/null \
 && tar xzf quran-json-3.1.2.tgz \
 && mkdir -p out/tr out/en \
 && cp package/dist/chapters/tr/*.json out/tr/ \
 && cp package/dist/chapters/en/*.json out/en/ \
 && node -e 'let n=0;for(let i=1;i<=114;i++)n+=require(`./out/tr/${i}.json`).verses.length;if(n!==6236){console.error("ayet sayisi "+n);process.exit(1)}console.log("114 sure, "+n+" ayet")'

# 2) nginx ile yayınla
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# / = tanıtım sayfası, /simulasyon/ = uygulama
COPY site/ /usr/share/nginx/html/
COPY index.html /usr/share/nginx/html/simulasyon/index.html
# PWA: manifest, service worker, simgeler
COPY pwa/ /usr/share/nginx/html/simulasyon/
COPY data/starter.json data/version.json /usr/share/nginx/html/data/
COPY --from=data /w/out/ /usr/share/nginx/html/data/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
