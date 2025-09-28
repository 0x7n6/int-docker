cp mongo-stack/.env.example mongo-stack/.env
docker compose --profile mongo up -d --build
# test
curl http://localhost:3002/health
