dev:
	pnpm dev

build:
	pnpm build

lint:
	pnpm biome check .

verify:
	./scripts/verify.sh

db:
	docker compose up -d db

db\:stop:
	docker compose down

db\:reset:
	docker compose down -v && docker compose up -d db && sleep 3 && make migrate && make seed

migrate:
	pnpm drizzle-kit migrate

seed:
	pnpm tsx scripts/seed.ts
