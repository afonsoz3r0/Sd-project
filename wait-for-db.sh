#!/bin/sh
# Wait for PostgreSQL to be ready

set -e

host="$1"
port="$2"
user="$3"
shift 3
cmd="$@"

until pg_isready -h "$host" -p "$port" -U "$user"; do
  >&2 echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done

>&2 echo "PostgreSQL is up - executing command"
exec $cmd







