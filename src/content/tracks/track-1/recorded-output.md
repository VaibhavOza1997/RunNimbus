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
```
