# Recorded terminal output: Track 1 sessions 1–4

Recorded 2026-12-25 on Linux (kernel 7.0, GNU bash 5.2, GNU coreutils), in a throwaway folder set up as
`/home/student`, with `LANG=C.UTF-8` and `TZ=UTC`. No Docker was used. Session files copy outputs from here.

Edits made before saving (so the public repository contains no details of the recording machine):

- the real username and group names were replaced with `student`, and the throwaway folder's path with `/home/student`;
- the `id` line was replaced with a typical learner's groups (`1000(student),27(sudo)`), because the real one listed the machine's own groups;
- error prefixes from the recording script (`/../record.sh: line 8:`) were replaced with `bash:`, which is what an interactive terminal prints.

`[exit N]` lines show each command's exit status; they are not printed by the terminal.

```text
## s01
$ pwd
/home/student
[exit 0]
$ ls
hello.sh
notes.txt
projects
[exit 0]
$ ls -l
total 12
-rw-r--r-- 1 student student   37 Dec 26 01:05 hello.sh
-rw-rw-r-- 1 student student    9 Dec 26 01:05 notes.txt
drwxrwxr-x 2 student student 4096 Dec 26 01:05 projects
[exit 0]
$ ls -a
.
..
.bashrc-demo
hello.sh
notes.txt
projects
[exit 0]
$ ls -la
total 24
drwxrwxr-x 3 student student 4096 Dec 26 01:05 .
drwxrwxr-x 3 student student 4096 Dec 26 01:05 ..
-rw-rw-r-- 1 student student   12 Dec 26 01:05 .bashrc-demo
-rw-r--r-- 1 student student   37 Dec 26 01:05 hello.sh
-rw-rw-r-- 1 student student    9 Dec 26 01:05 notes.txt
drwxrwxr-x 2 student student 4096 Dec 26 01:05 projects
[exit 0]
$ cd projects
[exit 0]
$ pwd
/home/student/projects
[exit 0]
$ cd ..
[exit 0]
$ pwd
/home/student
[exit 0]
$ echo hello
hello
[exit 0]
$ lss
bash: lss: command not found
[exit 127]
## s02
$ mkdir notes
[exit 0]
$ touch notes/todo.txt
[exit 0]
$ ls notes
todo.txt
[exit 0]
$ cp notes/todo.txt notes/todo-copy.txt
[exit 0]
$ mv notes/todo-copy.txt notes/done.txt
[exit 0]
$ ls notes
done.txt
todo.txt
[exit 0]
$ rm notes/done.txt
[exit 0]
$ rm notes
rm: cannot remove 'notes': Is a directory
[exit 1]
$ rm -r notes
[exit 0]
$ ls
hello.sh
notes.txt
projects
[exit 0]
$ cat notes.txt
Buy milk
[exit 0]
## s03
$ whoami
student
[exit 0]
$ id
uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)
[exit 0]
$ ls -l hello.sh
-rw-r--r-- 1 student student 37 Dec 26 01:05 hello.sh
[exit 0]
$ ./hello.sh
bash: ./hello.sh: Permission denied
[exit 126]
$ chmod u+x hello.sh
[exit 0]
$ ls -l hello.sh
-rwxr--r-- 1 student student 37 Dec 26 01:05 hello.sh
[exit 0]
$ ./hello.sh
Hello from a script
[exit 0]
$ chmod 777 hello.sh
[exit 0]
$ ls -l hello.sh
-rwxrwxrwx 1 student student 37 Dec 26 01:05 hello.sh
[exit 0]
$ chmod 755 hello.sh
[exit 0]
$ ls -l hello.sh
-rwxr-xr-x 1 student student 37 Dec 26 01:05 hello.sh
[exit 0]
## s04
$ echo $HOME
/home/student
[exit 0]
$ echo $USER
student
[exit 0]
$ export APP_MODE=dev
[exit 0]
$ echo $APP_MODE
dev
[exit 0]
$ env | grep APP_MODE
APP_MODE=dev
[exit 0]
$ unset APP_MODE
[exit 0]
$ echo "[$APP_MODE]"
[]
[exit 0]
## s04-history (interactive bash, fresh history file)
$ export APP_MODE=dev
$ echo $APP_MODE
dev
$ history
    1  export APP_MODE=dev
    2  echo $APP_MODE
    3  history
## Sessions 5 and 6 (Linux, bash 5.2, Python 3, recorded 2026-12-26)

### s05
(Each line ran in its own shell, so `echo $?` was recorded separately below.)
$ ls | grep fruit
fruit.txt
[exit 0]
$ cat app.log | grep ERROR
ERROR disk full
ERROR no token
[exit 0]
$ grep ERROR app.log
ERROR disk full
ERROR no token
[exit 0]
$ grep -c ERROR app.log
2
[exit 0]
$ cat nope.txt
cat: nope.txt: No such file or directory
[exit 1]
$ ls projects
weather
[exit 0]
$ cd nowhere
bash: cd: nowhere: No such file or directory
[exit 1]
$ grep pear fruit.txt
[exit 1]
$ printf "echo hi\n" > hi.sh; ./hi.sh
bash: ./hi.sh: Permission denied
[exit 126]
$ python3 projects/weather/weather.py
weather.py: no WEATHER_TOKEN
[exit 0]
$ command -v python3
/usr/bin/python3
[exit 0]
$ type ls
ls is /usr/bin/ls
[exit 0]

### s05 exit codes (one shell)
$ cat nope.txt
$ echo $?
cat: nope.txt: No such file or directory
1
$ grep pear fruit.txt
$ echo $?
1
$ pyhton3 --version
$ echo $?

### s06 (python3 -m http.server)
$ curl http://localhost:8000/fruit.txt
apple
banana
cherry
$ python3 -m http.server 8000   # a second time, while the first still runs
    self.socket.bind(self.server_address)
OSError: [Errno 98] Address already in use
--- first server log:
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
127.0.0.1 - - [DATE] "GET /fruit.txt HTTP/1.1" 200 -
curl 127.0.0.1 -> 200
--- bind 127.0.0.1 log:
Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ...
$ curl http://localhost:8000/   # nothing running
curl: (7) Failed to connect to localhost port 8000 after 0 ms: Couldn't connect to server
[exit 7]
--- Ctrl-C on http.server:
Serving HTTP on 0.0.0.0 port 8001 (http://0.0.0.0:8001/) ...

Keyboard interrupt received, exiting.
--- ps line (user replaced):
$ ps aux | grep http.server
 250736 student      python3 -m http.server 8002   (columns trimmed: real ps aux shows USER PID %CPU %MEM ... COMMAND)

### s06 weather.py (see app/weather.py)
$ python3 weather.py   (no token)
$ curl http://localhost:8000
No WEATHER_TOKEN set
weather.py listening on 127.0.0.1:8000
127.0.0.1 - - [DATE] "GET / HTTP/1.1" 200 -
$ WEATHER_TOKEN=demo python3 weather.py
$ curl http://localhost:8000
Sunny, 21 C (demo data)
$ python3 weather.py   (second copy)
OSError: [Errno 98] Address already in use
weather.py listening on 127.0.0.1:8000
127.0.0.1 - - [DATE] "GET / HTTP/1.1" 200 -
--- Ctrl-C:
weather.py listening on 127.0.0.1:8000
weather.py stopped

```

### weather.py used for the recordings above (story file, sessions 4–13)

```python
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

TOKEN = os.environ.get("WEATHER_TOKEN")
HOST = os.environ.get("HOST", "127.0.0.1")


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = b"Sunny, 21 C (demo data)\n" if TOKEN else b"No WEATHER_TOKEN set\n"
        self.send_response(200)
        self.end_headers()
        self.wfile.write(body)


print(f"weather.py listening on {HOST}:8000", flush=True)
try:
    HTTPServer((HOST, 8000), Handler).serve_forever()
except KeyboardInterrupt:
    print("weather.py stopped")
```

## Sessions 7–13: Docker

```
# Recorded Docker output for s07–s13 (Docker 29.1.3 on Linux, image python:3.13-slim, recorded 2026-12-26)

Read these notes before using the recording:
- Names were already changed from the recorder's `rn-` prefix to plain names (`web`, `weather`, `weather:1.0`). You may rename containers and tags; outputs must otherwise stay as recorded.
- `docker run -d` really prints a 64-character ID. The recorder cut it to 12 with `| cut -c1-12`, so: show the 12 characters and say in text that it prints a long ID (the first 12 are enough to name it). Because of that pipe, `[exit 0]` on those lines is the exit code of `cut`, not docker.
- The `web2` port clash: the real `docker run` exit code is 125 (Docker docs, "docker run" exit status). The trailing `d13a9f204d8f` shows the container was still created (then removed by the recorder). In a session, show only the error lines.
- `docker stop` on `python -m http.server` took about 10 s and gave `Exited (137)`: the server, running as PID 1, ignored the polite stop signal, so Docker forced it after 10 s. Use only if it helps; do not explain signals in depth.
- In s09, `curl ... | head -3` ends with exit 0 because of the pipe; curl's own code was 7.
- weather.py in a container: it listens on 127.0.0.1 *inside* the container, so a published port still gets "Connection reset by peer". With `-e HOST=0.0.0.0` (inside the container) and `-p 127.0.0.1:8000:8000` (on the host) it works and is reachable only from this computer. The Dockerfile in s11 sets `ENV HOST=0.0.0.0` for this reason.
- `-p 8000:8000` without an address publishes on 0.0.0.0 and [::]: every network the computer is on.
- The token `wx-EXAMPLE-not-a-real-token` is made up for the demo. Keep it obviously fake.
- `docker inspect` printed extra image variables (PATH, LANG, GPG_KEY, PYTHON_VERSION, PYTHON_SHA256). You may trim those lines in a teach block but say "(some lines left out)".
- `docker build` full output is long; only its last 4 lines were recorded. Show at most those, or say "(build output left out)".
- Not recorded, so do not show output for: any `:latest` image, `docker pull`, `docker exec`, `docker compose`, volumes. You may state documented facts about them in text (e.g. `python` with no tag means `python:latest`, a tag that moves when a new version comes out).

## s07
$ python3 --version
Python 3.12.3
[exit 0]
$ docker run --rm python:3.13-slim python --version
Python 3.13.18
[exit 0]
$ docker run --rm python:3.13-slim python -c 'print("hello from a container")'
hello from a container
[exit 0]
$ docker run --rm python:3.13-slim whoami
root
[exit 0]
$ docker run --rm python:3.13-slim cat /etc/os-release | head -2
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
NAME="Debian GNU/Linux"
[exit 0]
$ docker images python:3.13-slim
WARNING: This output is designed for human readability. For machine-readable output, please use --format.
IMAGE              ID             DISK USAGE   CONTENT SIZE   EXTRA
python:3.13-slim   8ecf205d1da0        179MB         45.3MB        
[exit 0]
## s08
$ docker run -d --name web python:3.13-slim python -m http.server 8000 | cut -c1-12
31a2ecfd87ac
[exit 0]
$ docker ps --format 'table {{.ID}}\t{{.Image}}\t{{.Status}}\t{{.Names}}'
CONTAINER ID   IMAGE              STATUS         NAMES
31a2ecfd87ac   python:3.13-slim   Up 2 seconds   web
[exit 0]
$ docker ps
CONTAINER ID   IMAGE              COMMAND                  CREATED         STATUS         PORTS     NAMES
31a2ecfd87ac   python:3.13-slim   "python -m http.serv…"   2 seconds ago   Up 2 seconds             web
[exit 0]
$ docker stop web
web
[exit 0]
$ docker ps -a --filter name=web --format 'table {{.Names}}\t{{.Status}}'
NAMES     STATUS
web       Exited (137) Less than a second ago
[exit 0]
$ docker rm web
web
[exit 0]
$ docker run --name tmp python:3.13-slim sh -c 'echo my notes > /tmp/notes.txt && cat /tmp/notes.txt'
my notes
[exit 0]
$ docker rm tmp
tmp
[exit 0]
$ docker run --rm python:3.13-slim cat /tmp/notes.txt
cat: /tmp/notes.txt: No such file or directory
[exit 1]
$ docker stop nothing
Error response from daemon: No such container: nothing
[exit 1]
## s09
$ docker run -d --name web python:3.13-slim python -m http.server 8000 | cut -c1-12
c5d3a3b3a05d
[exit 0]
$ curl -sS http://localhost:8000/ | head -3
curl: (7) Failed to connect to localhost port 8000 after 0 ms: Couldn't connect to server
[exit 0]
$ docker rm -f web
web
[exit 0]
$ docker run -d --name web -p 127.0.0.1:8000:8000 python:3.13-slim python -m http.server 8000 | cut -c1-12
f46ab65cec3f
[exit 0]
$ curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8000/
200
[exit 0]
$ docker ps --format 'table {{.Names}}\t{{.Ports}}'
NAMES     PORTS
web       127.0.0.1:8000->8000/tcp
[exit 0]
$ docker run -d --name web2 -p 127.0.0.1:8000:8000 python:3.13-slim python -m http.server 8000 | cut -c1-12
docker: Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint web2 (96f4d6969cc79dd4d0e6d95fcafa6e0563345b5bef1b2b7b1dd5e1e748160c28): Bind for 127.0.0.1:8000 failed: port is already allocated

Run 'docker run --help' for more information
d13a9f204d8f
[exit 0]
$ docker rm -f web web2
web
web2
[exit 0]
$ docker run -d --name web -p 8000:8000 python:3.13-slim python -m http.server 8000 | cut -c1-12
7b0af0ff0432
[exit 0]
$ docker ps --format 'table {{.Names}}\t{{.Ports}}'
NAMES     PORTS
web       0.0.0.0:8000->8000/tcp, [::]:8000->8000/tcp
[exit 0]
$ docker rm -f web
web
[exit 0]
$ docker run -d --name weather -p 127.0.0.1:8000:8000 -v "$PWD/weather.py:/app/weather.py:ro" -w /app python:3.13-slim python weather.py | cut -c1-12
ddb7125c337f
[exit 0]
$ docker logs weather
weather.py listening on 127.0.0.1:8000
[exit 0]
$ curl -sS http://localhost:8000/
curl: (56) Recv failure: Connection reset by peer
[exit 56]
$ docker rm -f weather
weather
[exit 0]
$ docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 -v "$PWD/weather.py:/app/weather.py:ro" -w /app python:3.13-slim python weather.py | cut -c1-12
4b65a1a87bdc
[exit 0]
$ docker logs weather
weather.py listening on 0.0.0.0:8000
[exit 0]
$ curl -sS http://localhost:8000/
No WEATHER_TOKEN set
[exit 0]
$ docker rm -f weather
weather
[exit 0]
## s10
$ docker run -d --name env-demo -e WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token python:3.13-slim sleep 60 | cut -c1-12
77116f55e1c6
[exit 0]
$ docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' env-demo
WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token
PATH=/usr/local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
LANG=C.UTF-8
GPG_KEY=7169605F62C751356D054A26A821E680E5FA6305
PYTHON_VERSION=3.13.18
PYTHON_SHA256=abb0102e6d4ae027509bcb82327d9dd85515b44a3ba8ad538cfc5e9847029f68

[exit 0]
$ docker rm -f env-demo
env-demo
[exit 0]
$ cat weather.env
WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token
[exit 0]
$ docker run --rm --env-file weather.env python:3.13-slim env | grep WEATHER
WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token
[exit 0]
$ docker run --rm --env-file weather.env python:3.13-slim printenv WEATHER_TOKEN
wx-EXAMPLE-not-a-real-token
[exit 0]
## s11
$ cat Dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY weather.py .
ENV HOST=0.0.0.0
CMD ["python", "weather.py"]
[exit 0]
$ docker build -t weather:1.0 . 2>&1 | tail -4
#8 exporting manifest list sha256:bd4e422b4cbd019908a63e32eeed349f6311b2b203531fd182ea45610f799054 done
#8 naming to docker.io/library/weather:1.0 done
#8 unpacking to docker.io/library/weather:1.0 0.0s done
#8 DONE 0.2s
[exit 0]
$ docker images weather
WARNING: This output is designed for human readability. For machine-readable output, please use --format.
IMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA
weather:1.0   bd4e422b4cbd        176MB         43.1MB        
[exit 0]
$ docker history weather:1.0 --format '{{.CreatedBy}}' | head -5
CMD ["python" "weather.py"]
ENV HOST=0.0.0.0
COPY weather.py . # buildkit
WORKDIR /app
CMD ["python3"]
[exit 0]
$ cd bad && docker build -q -t weather:copyall . >/dev/null && docker run --rm weather:copyall ls -a /app
.
..
Dockerfile
weather.env
weather.py
[exit 0]
$ docker run --rm weather:copyall cat /app/weather.env
WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token
[exit 0]
$ cat bad/.dockerignore
weather.env
.git
[exit 0]
$ cd bad && docker build -q -t weather:ignored . >/dev/null && docker run --rm weather:ignored ls -a /app
.
..
.dockerignore
Dockerfile
weather.py
[exit 0]
$ cd bad && docker build -q -t weather:baked -f Dockerfile.env . >/dev/null && docker history weather:baked --format '{{.CreatedBy}}' | head -2
ENV WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token
CMD ["python3"]
[exit 0]
## s12
$ docker run --rm weather:1.0 whoami
root
[exit 0]
$ docker run --rm weather:1.0 id
uid=0(root) gid=0(root) groups=0(root)
[exit 0]
$ cat Dockerfile.user
FROM python:3.13-slim
RUN useradd --create-home app
WORKDIR /app
COPY --chown=app weather.py .
USER app
ENV HOST=0.0.0.0
CMD ["python", "weather.py"]
[exit 0]
$ docker build -q -t weather:1.1 -f Dockerfile.user . >/dev/null && docker run --rm weather:1.1 whoami
app
[exit 0]
$ docker run --rm weather:1.1 id
uid=1000(app) gid=1000(app) groups=1000(app)
[exit 0]
$ docker run --rm weather:1.1 ls -l /app
total 4
-rw-rw-r-- 1 app app 567 Dec 26 21:10 weather.py
[exit 0]
$ docker run --rm weather:1.1 touch /etc/test
touch: cannot touch '/etc/test': Permission denied
[exit 1]
## s13
$ docker run -d --name weather -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.1 | cut -c1-12
e698fd94f577
[exit 0]
$ docker logs weather
weather.py listening on 0.0.0.0:8000
[exit 0]
$ curl -sS http://localhost:8000/
Sunny, 21 C (demo data)
[exit 0]
$ docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'
NAMES        IMAGE            PORTS
weather   weather:1.1   127.0.0.1:8000->8000/tcp
[exit 0]
$ docker stop weather && docker rm weather
weather
weather
[exit 0]

## extra (recorded 2026-12-26, same machine; `docker ps -a` after a 1-second stop; container renamed to web)
$ docker run --rm python:3.13-slim
[exit 0]
$ docker run --rm python:3.13-slim sh
[exit 0]
$ python3 -c 'print("hello from a container")'  (on the laptop)
hello from a container
[exit 0]
$ docker run --rm python:3.13-slim sh -c 'echo my notes > /tmp/notes.txt'
[exit 0]
$ docker run -d --name web python:3.13-slim python -m http.server 8000  (full ID)
42268b0d6670… (64 characters in all)
$ docker ps
CONTAINER ID   IMAGE              COMMAND                  CREATED         STATUS         PORTS     NAMES
42268b0d6670   python:3.13-slim   "python -m http.serv…"   2 seconds ago   Up 2 seconds             web   
$ docker ps -a  (after docker stop web)
CONTAINER ID   IMAGE              COMMAND                  CREATED         STATUS                                PORTS     NAMES
42268b0d6670   python:3.13-slim   "python -m http.serv…"   3 seconds ago   Exited (137) Less than a second ago             web   
$ docker ps  (nothing running)
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
[exit 0]
$ docker run --rm -e WEATHER_TOKEN python:3.13-slim printenv WEATHER_TOKEN   (shell: export WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token)
wx-EXAMPLE-not-a-real-token
[exit 0]
$ docker run --rm python:3.13-slim printenv WEATHER_TOKEN   (same shell, no -e)
[exit 1]

## extra 2 (recorded 2026-12-26, same machine; images named weather:<tag>)
## built without ENV HOST (Dockerfile.nohost)
FROM python:3.13-slim
WORKDIR /app
COPY weather.py .
CMD ["python", "weather.py"]
$ docker run -d --name weather -p 127.0.0.1:8000:8000 weather:nohost | cut -c1-12
98fa60bba3ff
[exit 0]
$ docker logs weather
weather.py listening on 127.0.0.1:8000
[exit 0]
$ curl -sS http://localhost:8000/
curl: (56) Recv failure: Connection reset by peer
[exit 56]
## COPY . . then RUN rm weather.env (Dockerfile.rm)
FROM python:3.13-slim
WORKDIR /app
COPY . .
RUN rm weather.env
CMD ["python", "weather.py"]
$ docker run --rm weather:rm ls -a /app
.
..
Dockerfile
Dockerfile.nochown
Dockerfile.nohost
Dockerfile.rm
Dockerfile.user
weather.py
[exit 0]
$ docker history weather:rm --format '{{.CreatedBy}}\t{{.Size}}' | head -4
CMD ["python" "weather.py"]	0B
RUN /bin/sh -c rm weather.env # buildkit	8.19kB
COPY . . # buildkit	36.9kB
WORKDIR /app	8.19kB
[exit 0]
## weather:1.1 (Dockerfile.user)
$ docker run --rm weather:1.1 touch /home/app/test
[exit 0]
$ docker run --rm weather:1.1 ls -ld /app
drwxr-xr-x 1 root root 4096 Dec 26 22:37 /app
[exit 0]
$ docker run --rm weather:1.1 touch /app/test
touch: cannot touch '/app/test': Permission denied
[exit 1]
## no --chown (Dockerfile.nochown)
FROM python:3.13-slim
RUN useradd --create-home app
WORKDIR /app
COPY weather.py .
USER app
CMD ["python", "weather.py"]
$ docker run --rm weather:nochown ls -l /app
total 4
-rw-rw-r-- 1 root root 567 Dec 26 22:47 weather.py
[exit 0]
## weather:1.0
$ docker run --rm weather:1.0 python --version
Python 3.13.18
[exit 0]
$ docker history weather:1.0
IMAGE          CREATED          CREATED BY                                      SIZE      COMMENT
1b047f5a5d98   10 minutes ago   CMD ["python" "weather.py"]                     0B        buildkit.dockerfile.v0
<missing>      10 minutes ago   ENV HOST=0.0.0.0                                0B        buildkit.dockerfile.v0
<missing>      10 minutes ago   COPY weather.py . # buildkit                    12.3kB    buildkit.dockerfile.v0
<missing>      10 minutes ago   WORKDIR /app                                    8.19kB    buildkit.dockerfile.v0
<missing>      7 days ago       CMD ["python3"]                                 0B        buildkit.dockerfile.v0
<missing>      7 days ago       RUN /bin/sh -c set -eux;  for src in idle3 p…   16.4kB    buildkit.dockerfile.v0
<missing>      7 days ago       RUN /bin/sh -c set -eux;   savedAptMark="$(a…   40.5MB    buildkit.dockerfile.v0
<missing>      7 days ago       ENV PYTHON_SHA256=abb0102e6d4ae027509bcb8232…   0B        buildkit.dockerfile.v0
<missing>      7 days ago       ENV PYTHON_VERSION=3.13.18                      0B        buildkit.dockerfile.v0
<missing>      7 days ago       ENV GPG_KEY=7169605F62C751356D054A26A821E680…   0B        buildkit.dockerfile.v0
<missing>      7 days ago       RUN /bin/sh -c set -eux;  apt-get update;  a…   4.79MB    buildkit.dockerfile.v0
<missing>      7 days ago       ENV LANG=C.UTF-8                                0B        buildkit.dockerfile.v0
<missing>      7 days ago       ENV PATH=/usr/local/bin:/usr/local/sbin:/usr…   0B        buildkit.dockerfile.v0
<missing>      8 days ago       # debian.sh --arch 'amd64' out/ 'trixie' '@1…   88MB      debuerreotype 0.18
[exit 0]
```
