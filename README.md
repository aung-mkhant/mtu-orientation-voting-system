# Notes

## Migrate model

docker compose --profile dev up --build

Then, to seed database run:

docker compose exec dev-server npm run db:generate

docker compose exec dev-server npm run db:migrate

docker compose exec dev-server npm run db:seed

docker compose exec dev-server npm run db:seed

```shell
docker compose down -v
```

```shell
docker compose up --build
```
