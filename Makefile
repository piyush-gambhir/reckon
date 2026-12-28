.PHONY: build check test install

build:
	cargo build --locked --release

check:
	cargo fmt --all -- --check
	cargo clippy --locked --all-targets -- -D warnings

test:
	cargo test --locked
	cargo build --locked
	python3 -B -m unittest discover -s tests -p 'test_*.py' -v
	bash tests/test-cli-install.sh

install: build
	cargo install --locked --path .

.PHONY: web-dev web-build web-check
web-dev:
	cd web && pnpm dev
web-build:
	cd web && pnpm build
web-check:
	cd web && pnpm run types:check && pnpm build && pnpm run test:search
