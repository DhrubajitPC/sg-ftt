dev:
	pnpm dev

build:
	pnpm build

lint:
	pnpm biome check .

verify:
	./scripts/verify.sh
