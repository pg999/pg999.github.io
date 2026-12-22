#!/bin/bash
# Preview the website on this computer. Needs Docker to be running.
#   ./preview.sh start    build the site and open it in the browser
#   ./preview.sh stop     stop the preview

cd "$(dirname "$0")" || exit 1

name=pg-site-preview
image=pg-site-test
url=http://localhost:4000

running() { [ -n "$(docker ps -q -f "name=^$name$")" ]; }

start() {
  if running; then
    echo "Already running at $url"
    return
  fi

  if ! docker image inspect "$image" >/dev/null 2>&1; then
    echo "First run: setting up the preview. This can take a few minutes."
    docker build -t "$image" - <<'DOCKERFILE' || exit 1
FROM ruby:3.3
RUN gem install --no-document jekyll:3.10.0 webrick kramdown-parser-gfm
DOCKERFILE
  fi

  docker rm "$name" >/dev/null 2>&1   # left over from a failed start
  docker run -d --name "$name" -p 127.0.0.1:4000:4000 -v "$PWD":/site:ro "$image" \
    jekyll serve --host 0.0.0.0 --force_polling -s /site -d /tmp/out >/dev/null || exit 1

  for _ in $(seq 20); do
    if curl -sf -o /dev/null "$url"; then
      echo "Running at $url"
      echo "Refresh the page to see your edits. Stop it with: ./preview.sh stop"
      command -v open >/dev/null && open "$url"
      return
    fi
    running || break
    sleep 1
  done

  echo "The preview didn't start. The error was:"
  docker logs "$name" 2>&1 | grep -i error | head -5
  docker rm -f "$name" >/dev/null
  exit 1
}

stop() {
  if running; then
    docker stop -t 2 "$name" >/dev/null && docker rm "$name" >/dev/null && echo "Stopped"
  else
    echo "Not running"
  fi
}

if ! docker info >/dev/null 2>&1; then
  echo "Docker isn't running. Open Docker Desktop, then try again."
  exit 1
fi

case "$1" in
  start) start ;;
  stop) stop ;;
  *) echo "Usage: ./preview.sh start | stop"; exit 1 ;;
esac
