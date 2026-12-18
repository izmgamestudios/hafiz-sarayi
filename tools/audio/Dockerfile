# Hafız Sarayı ses işi: tilavet + kelime kelime (indir, sıkıştır) ve TR/EN meal (Piper ile üret)
# Kullanım (sunucuda):
#   docker build -t hafiz-audio tools/audio
#   docker run -d --name hafiz-audio --restart on-failure:5 --cpus 2 -v /data/hafiz-audio:/out hafiz-audio
FROM python:3.11-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir piper-tts==1.2.0
ENV OMP_NUM_THREADS=2 PYTHONUNBUFFERED=1 OUT=/out
WORKDIR /job
COPY build_audio.py /job/build_audio.py
CMD ["nice", "-n", "15", "python", "/job/build_audio.py"]
