.PHONY: up down dev logs build clean

up:
	docker compose up --build -d

down:
	docker compose down

dev:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

logs:
	docker compose logs -f

build:
	docker compose build

clean:
	docker compose down --rmi local --volumes --remove-orphans
