cp mysql-stack/.env.example mysql-stack/.env
docker compose --profile mysql up -d --build
# test
curl http://localhost:3001/health
