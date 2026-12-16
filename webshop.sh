#!/usr/bin/env bash
# Central control script for the WebShopProject containers: database, backend, frontend.
#
# Every part lives in its own folder with its own compose.yaml. The parts are connected through
# the shared Docker network "webshop-network", which this script creates. The start order matters
# (database -> backend -> frontend), so "up" starts one part, waits until its healthcheck reports
# "healthy", and only then starts the next one.
#
# Usage: ./webshop.sh [command] [part]        (./webshop.sh help lists the commands)
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"   # every path below is relative to the repository root

readonly NETWORK_NAME="webshop-network"
readonly WAIT_TIMEOUT_SECONDS=120
# Start order: the database must be ready before the backend, the backend before the frontend.
readonly PART_ORDER=(db backend frontend)

# ---------------------------------------------------------------- helpers

folder_of()    { if [[ "$1" == db ]]; then echo database; else echo "$1"; fi; }
container_of() { echo "webshop-$1"; }
is_buildable() { [[ "$1" != db ]]; }
# The database uses an official image; backend and frontend need their own source code to build.
has_code()     { ! is_buildable "$1" || [[ -f "$(folder_of "$1")/package.json" ]]; }

step() { printf '\033[36m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[33m    %s\033[0m\n' "$*"; }
fail() { printf '\033[31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

compose() {  # compose <part> <docker compose arguments...>
  local part=$1
  shift
  docker compose -f "$(folder_of "$part")/compose.yaml" "$@"
}

# Reads KEY=value from a part's .env file (used to print the right URLs when ports were changed)
env_value() {  # env_value <part> <KEY> <default>
  local file value=""
  file="$(folder_of "$1")/.env"
  if [[ -f "$file" ]]; then
    value="$(grep -E "^[[:space:]]*$2[[:space:]]*=" "$file" | tail -n 1 | cut -d= -f2- | tr -d '\r[:space:]' || true)"
  fi
  echo "${value:-$3}"
}

validate_part() {
  case "${1:-}" in
    db | backend | frontend) ;;
    *) fail "Which part? Usage: ./webshop.sh $2 db|backend|frontend" ;;
  esac
}

assert_docker_running() {
  command -v docker >/dev/null 2>&1 \
    || fail "Docker is not installed. Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  docker info >/dev/null 2>&1 || fail "Docker is not running. Please start Docker Desktop and try again."
}

ensure_env_files() {
  local part folder
  for part in "${PART_ORDER[@]}"; do
    folder="$(folder_of "$part")"
    if [[ ! -f "$folder/.env" && -f "$folder/.env.example" ]]; then
      cp "$folder/.env.example" "$folder/.env"
      warn "$folder/.env was missing - created it from .env.example (review the values!)"
    fi
  done
}

ensure_network() {
  if ! docker network inspect "$NETWORK_NAME" >/dev/null 2>&1; then
    step "Creating Docker network $NETWORK_NAME"
    docker network create "$NETWORK_NAME" >/dev/null
  fi
}

prepare() {
  assert_docker_running
  ensure_env_files
  ensure_network
}

fail_with_logs() {
  local container
  container="$(container_of "$1")"
  printf '\033[31mERROR: %s did not become healthy within %s seconds. Last log lines of %s:\033[0m\n' \
    "$1" "$WAIT_TIMEOUT_SECONDS" "$container" >&2
  docker logs --tail 50 "$container" || true
  exit 1
}

start_part() {  # start_part <part> [extra "docker compose up" options...]
  local part=$1
  shift
  local args=(up -d --wait --wait-timeout "$WAIT_TIMEOUT_SECONDS" "$@")
  if [[ "$part" == "backend" ]]; then
    check_backend_database
  elif is_buildable "$part"; then
    args+=(--build)
  fi
  step "Starting $part (waiting until it is healthy)"
  compose "$part" "${args[@]}" || fail_with_logs "$part"
}

update_database_schema() {
  step "Applying the database schema"
  compose db exec -T db sh -c 'exec sh /docker-entrypoint-initdb.d/tools/apply-schema.sh' \
    || fail "Could not apply the database schema. Check the database logs and credentials."
}

check_backend_database() {
  step "Checking the database with the backend configuration"
  compose backend run --rm --build --no-deps -T backend node src/server.js --check-db \
    || fail "Backend database check failed. See the error above."
}

print_urls() {  # print_urls <started parts...>
  local started=" $* "
  echo
  printf '\033[32mWebShopProject is running:\033[0m\n'
  if [[ "$started" == *" frontend "* ]]; then
    local fe_port
    fe_port="$(env_value frontend FRONTEND_HOST_PORT 3000)"
    echo "  Webshop             http://localhost:$fe_port"
    echo "  Sign in / register  http://localhost:$fe_port/bejelentkezes"
    echo "  Admin panel         http://localhost:$fe_port/admin/products"
  fi
  if [[ "$started" == *" backend "* ]]; then
    local be_port
    be_port="$(env_value backend BACKEND_HOST_PORT 8080)"
    echo "  REST API            http://localhost:$be_port/api/v1"
    echo "  API docs (Swagger)  http://localhost:$be_port/api/docs"
    echo "  Health check        http://localhost:$be_port/api/health"
  fi
  if [[ "$started" == *" db "* ]]; then
    echo "  MySQL               localhost:$(env_value db DB_HOST_PORT 3307)"
    echo "  phpMyAdmin          http://localhost:$(env_value db PMA_HOST_PORT 8081)"
  fi
}

# ---------------------------------------------------------------- commands

cmd_up() {
  prepare
  local part
  local started=()
  for part in "${PART_ORDER[@]}"; do
    if ! has_code "$part"; then
      warn "Skipping $part - $(folder_of "$part")/package.json does not exist yet (no application code)."
      continue
    fi
    start_part "$part"
    if [[ "$part" == "db" ]]; then update_database_schema; fi
    started+=("$part")
  done
  print_urls "${started[@]}"
}

cmd_down() {
  prepare
  local i
  for ((i = ${#PART_ORDER[@]} - 1; i >= 0; i--)); do
    step "Stopping ${PART_ORDER[i]}"
    compose "${PART_ORDER[i]}" down
  done
}

cmd_status() {
  assert_docker_running
  docker ps -a --filter "name=webshop-" --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
}

cmd_logs() {
  validate_part "${1:-}" logs
  assert_docker_running
  docker logs -f --tail 100 "$(container_of "$1")"
}

cmd_rebuild() {
  validate_part "${1:-}" rebuild
  has_code "$1" || fail "$(folder_of "$1")/package.json does not exist yet - there is nothing to build."
  prepare
  if [[ "$1" == "backend" ]]; then update_database_schema; fi
  start_part "$1" --force-recreate
}

cmd_reset_db() {
  if [[ "${1:-}" != "--yes" ]]; then
    warn "This DELETES all data in the database volume and recreates it from database/init/*.sql."
    local answer
    read -r -p "Type 'yes' to continue: " answer
    if [[ "$answer" != "yes" ]]; then
      echo "Cancelled."
      return
    fi
  fi
  prepare
  step "Removing the database container and its volume"
  compose db down --volumes
  start_part db
  printf '\033[32m%s\033[0m\n' "The database was recreated from the init scripts."
}

cmd_dump() {
  assert_docker_running
  bash database/scripts/export-dump.sh
}

cmd_check_db() {
  has_code backend || fail "The backend is required to check its database."
  prepare
  check_backend_database
}

usage() {
  cat <<'EOF'
Usage: ./webshop.sh [command] [part]

Commands:
  up                start everything in order: db -> backend -> frontend (default)
  down              stop and remove the containers (data in volumes is kept)
  restart           down + up
  status            list the containers and their health
  logs <part>       follow the logs of db, backend or frontend
  rebuild <part>    rebuild the image of one part and restart it (after code changes)
  check-db          check the running database with the backend configuration
  reset-db [--yes]  DELETE the database volume and recreate it from database/init/*.sql
  dump              export the database to database/dump/webshop_dump.sql
  help              show this text
EOF
}

# ---------------------------------------------------------------- main

main() {
  local command="${1:-up}"
  if [[ $# -gt 0 ]]; then
    shift
  fi
  case "$command" in
    up) cmd_up ;;
    down) cmd_down ;;
    restart)
      cmd_down
      cmd_up
      ;;
    status) cmd_status ;;
    logs) cmd_logs "$@" ;;
    rebuild) cmd_rebuild "$@" ;;
    check-db) cmd_check_db ;;
    reset-db) cmd_reset_db "$@" ;;
    dump) cmd_dump ;;
    help | -h | --help) usage ;;
    *)
      usage
      fail "Unknown command: $command"
      ;;
  esac
}

main "$@"
