# Hafız Sarayı veritabanı: PocketBase (başvurular, gönüllü pozisyonlar, hata bildirimleri, danışman incelemeleri)
# Sunucuda:
#   docker build -t hafiz-pb tools/pocketbase
#   docker run -d --name hafiz-pb --restart unless-stopped --network coolify --memory 256m -v /data/hafiz-pb:/pb/pb_data hafiz-pb
# İlk açılışta yönetici (superuser) yoksa günlükte tek kullanımlık kurulum bağlantısı yazar: docker logs hafiz-pb
FROM alpine:3.20
ARG PB_VERSION=0.28.4
RUN apk add --no-cache ca-certificates unzip wget \
 && wget -q https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip -O /tmp/pb.zip \
 && unzip /tmp/pb.zip -d /pb && rm /tmp/pb.zip && chmod +x /pb/pocketbase
COPY pb_migrations /pb/pb_migrations
COPY pb_hooks /pb/pb_hooks
EXPOSE 8090
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb/pb_data", "--migrationsDir=/pb/pb_migrations", "--hooksDir=/pb/pb_hooks"]
