import type { Lesson, Module } from "./types";

export const gitModules: Module[] = [
  {
    id: "git-foundations",
    label: "Foundations",
    blurb: "The mental model and your first repository",
  },
  {
    id: "git-changes",
    label: "Changes",
    blurb: "Stage, commit and read the history",
  },
  {
    id: "git-branching",
    label: "Branching",
    blurb: "Work on more than one idea at a time",
  },
  {
    id: "git-recovery",
    label: "Recovery & remotes",
    blurb: "Undo mistakes and share a repository",
  },
];

export const gitLessons: Lesson[] = [
  {
    slug: "git-mental-model",
    module: "git-foundations",
    title: "Git in one picture (and what GitHub is not)",
    summary:
      "Three places your work lives, one command to see them, and a clean line between Git and GitHub.",
    minutes: 7,
    blocks: [
      {
        kind: "p",
        text: "Git is a **version control system**. It records snapshots of a project so you can see what changed, go back, and work on more than one idea without copying folders. It runs on your computer and needs no internet.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "**Git is not GitHub.** GitHub, GitLab and Bitbucket are websites that *host* Git repositories. Git is the tool; those are places to keep the result. Every lesson in this topic is about the `git` command line only — no account, no website.",
      },
      { kind: "h", text: "Three places your work lives" },
      {
        kind: "list",
        items: [
          "**Working directory** — the files you actually edit.",
          "**Staging area** — the changes you have chosen for the next snapshot.",
          "**Repository** — the hidden `.git` folder where commits are stored.",
        ],
      },
      {
        kind: "code",
        lang: "sh",
        caption: "The loop you will repeat forever",
        code: `# what changed?
git status

# choose changes for the next snapshot
git add notes.txt

# record the snapshot with a message
git commit -m "Add notes"`,
      },
      {
        kind: "p",
        text: "A **commit** is a snapshot plus a message, a hash and a pointer to its parent. A **branch** is just a movable pointer to a commit, and `HEAD` is the pointer you are standing on. That is most of the model.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "Run `git status` constantly. It is the cheapest way to know what Git thinks is happening, and it usually tells you the next command to run.",
      },
    ],
    exercises: [
      {
        id: "git-status",
        title: "Ask Git what changed",
        task: "You are inside a Git repository and want to see which files are modified, staged or untracked. Type the command.",
        accept: ["git status"],
        result: `On branch main
Changes not staged for commit:
  modified:   notes.txt

no changes added to commit`,
        hints: [
          "Every Git command starts with `git`.",
          "The second word is the thing you want to know: the **state** of the repository.",
          "`git status` is two words and zero arguments.",
        ],
        solution: "git status",
      },
    ],
  },
  {
    slug: "git-setup",
    module: "git-foundations",
    title: "Setup and your first repository",
    summary:
      "Check the install, set your identity once, then turn any folder into a Git repository.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "First, check that Git is installed. Anything above version 2 is fine — the commands in this topic have not changed in years.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "Check, then introduce yourself",
        code: `git --version
# git version 2.43.0

git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main`,
      },
      {
        kind: "p",
        text: "Every commit records an author. The `--global` flag writes those values to `~/.gitconfig` once, so you never repeat them. The last line makes `main` the default branch name instead of `master`.",
      },
      { kind: "h", text: "Turn a folder into a repository" },
      {
        kind: "code",
        lang: "sh",
        code: `cd ~/projects/notes
git init

# Initialized empty Git repository in ~/projects/notes/.git/
git status
# On branch main
# No commits yet`,
      },
      {
        kind: "p",
        text: "`git init` creates the hidden `.git` folder. Your existing files are untouched and still untracked — Git only starts recording what you add and commit.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "Run `git init` once per project, at the folder that should be versioned. Creating a repository inside another repository confuses everything.",
      },
    ],
    exercises: [
      {
        id: "git-init",
        title: "Start a repository",
        task: "You are in a new project folder that is not under version control yet. Turn it into a Git repository.",
        accept: ["git init"],
        result: "Initialized empty Git repository in /home/you/notes/.git/",
        hints: [
          "The command is short — it is the word that means \"initialise\".",
          "Do not create a commit first; there is nothing to commit yet.",
          "`git init` in the folder you want to track.",
        ],
        solution: "git init",
      },
    ],
  },
  {
    slug: "git-staging",
    module: "git-changes",
    title: "Staging: choosing what goes into the snapshot",
    summary:
      "Read the status codes, add files on purpose, and see the difference before you commit.",
    minutes: 7,
    blocks: [
      {
        kind: "p",
        text: "Git does not commit everything you changed. You **stage** the changes that belong together, then commit them. That extra step is what lets one commit be one coherent idea.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "Status, add, and the two diffs",
        code: `git status --short

#  M notes.txt      modified, not staged
# M  app.js         staged
# ?? draft.md       untracked

git add notes.txt    # stage one file
git add .            # stage everything in this folder

git diff             # working directory vs staging area
git diff --staged    # staging area vs last commit`,
      },
      {
        kind: "list",
        items: [
          "The **left** column is the staging area, the **right** column is the working directory.",
          "`??` means Git has never seen the file — add it to start tracking it.",
          "New files are never staged automatically, even after the first commit.",
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "Read `git diff` before `git add`. It is the last moment you can catch a stray debug line or a secret before it lands in history.",
      },
    ],
    exercises: [
      {
        id: "git-add-all",
        title: "Stage everything",
        task: "You changed three files in the current folder and want all of those changes in the next commit. Stage every change.",
        accept: ["git add .", "git add -A", "git add --all"],
        result: "Changes staged. Run git status to confirm.",
        hints: [
          "`git add` takes a path; the current folder is `.`.",
          "There is also a flag that means \"all\": `-A` (or `--all`).",
          "`git add .` is the shortest answer.",
        ],
        solution: "git add .",
      },
    ],
  },
  {
    slug: "git-commit",
    module: "git-changes",
    title: "Commits: snapshots with a reason",
    summary:
      "Record the staged changes with a message a future reader — usually you — can understand.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "A commit stores whatever is staged. The message is not decoration: it is the only explanation your future self gets when reading `git log` six months from now.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "One change, one commit",
        code: `git add .
git commit -m "Add first lesson"

# [main 1a2b3c4] Add first lesson
#  1 file changed, 12 insertions(+)

git log --oneline -1
# 1a2b3c4 Add first lesson`,
      },
      {
        kind: "p",
        text: "Write the subject in the imperative, as if finishing the sentence *\"This commit will…\"*: `Add first lesson`, not `Added` or `adding`. Keep it under about 50 characters, then leave a blank line and explain **why** in the body if it needs context.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "`git commit -am \"message\"` stages already-tracked files for you, but it silently ignores **new** files. Learn the two-step `add` + `commit` flow first.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "`git commit --amend` replaces the last commit. Only use it before that commit is pushed — amend rewrites history.",
      },
    ],
    exercises: [
      {
        id: "git-commit",
        title: "Commit with a message",
        task: "Your changes are already staged. Commit them with the exact message **Add first lesson**.",
        accept: ['git commit -m "Add first lesson"', "git commit -m 'Add first lesson'"],
        result: `[main 1a2b3c4] Add first lesson
 1 file changed, 12 insertions(+)`,
        hints: [
          "A message is passed with the `-m` flag.",
          "Put the message in quotes because it contains spaces.",
          "`git commit -m \"Add first lesson\"`",
        ],
        solution: 'git commit -m "Add first lesson"',
      },
    ],
  },
  {
    slug: "git-history",
    module: "git-changes",
    title: "Reading the history",
    summary:
      "Find out what happened, when, and which line came from where — without leaving the terminal.",
    minutes: 6,
    blocks: [
      {
        kind: "p",
        text: "Every commit has a hash, a parent, an author and a date. The history is the chain of those commits, and Git gives you good tools to walk it.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "Four ways into the history",
        code: `git log
git log --oneline

git show 1a2b3c4          # one commit, with its diff
git diff HEAD~1            # this commit against its parent
git blame notes.txt         # which commit last touched each line`,
      },
      {
        kind: "p",
        text: "`git log` is verbose by default: full hashes, authors, dates and messages. `--oneline` compresses each commit to one line — enough to scan the story before you ask for details.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "`git log --oneline --graph --all` draws the branch structure as ASCII. It is the fastest way to see why a merge happened.",
      },
    ],
    exercises: [
      {
        id: "git-log-oneline",
        title: "A compact history",
        task: "Show the commit history as one short line per commit.",
        accept: ["git log --oneline"],
        result: `1a2b3c4 Add first lesson
9f8e7d6 Initial commit`,
        hints: [
          "Start with `git log`.",
          "The flag you need says \"one line\": `--oneline`.",
          "`git log --oneline`",
        ],
        solution: "git log --oneline",
      },
    ],
  },
  {
    slug: "git-branching",
    module: "git-branching",
    title: "Branches: parallel versions of the same project",
    summary:
      "Create a branch for the next idea, switch between them, and delete it when you are done.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "A branch is a movable pointer to a commit. Creating one costs almost nothing and changes no files — it just gives you a name for a line of work.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "Create, switch, clean up",
        code: `git branch                 # list branches, * marks where you are

git switch -c feedback     # create + switch (Git 2.23+)
git checkout -b feedback    # the older equivalent

git switch main

git branch -d feedback     # delete a merged branch`,
      },
      {
        kind: "p",
        text: "`switch` is the modern command for changing branches; `checkout` still works and does more than one job. Use `switch` for branches and `restore` for files, and the intent stays obvious.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "Uncommitted changes come with you when you switch branches. Commit them or run `git stash` first, or they will follow you into the other branch.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "Name branches after the work: `feedback`, `fix-login`, `lesson-3`. `temp` and `new` stop being meaningful by Friday.",
      },
    ],
    exercises: [
      {
        id: "git-switch-branch",
        title: "Create and switch",
        task: "Create a new branch called **feedback** and switch to it in the same command.",
        accept: ["git switch -c feedback", "git checkout -b feedback"],
        result: "Switched to a new branch 'feedback'",
        hints: [
          "There are two commands that switch branches; one is newer.",
          "The flag that creates a branch is `-c` for `switch` (or `-b` for `checkout`).",
          "`git switch -c feedback`",
        ],
        solution: "git switch -c feedback",
      },
    ],
  },
  {
    slug: "git-merging",
    module: "git-branching",
    title: "Merging: bringing an idea back",
    summary:
      "Move the work from a branch onto main, and understand what a conflict actually asks you to do.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "Merging takes the commits from one branch and adds them to another. You merge **into the branch you are standing on**, so switch to the destination first.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "The whole operation",
        code: `git switch main
git merge feedback

# when main has not moved since the branch was created:
# Fast-forward

# otherwise Git creates a merge commit with two parents`,
      },
      {
        kind: "p",
        text: "A **fast-forward** just moves the pointer — no new commit. If both branches have new commits, Git creates a merge commit so the history records both parents.",
      },
      { kind: "h", text: "When a conflict happens" },
      {
        kind: "code",
        lang: "sh",
        code: `git merge feedback
# CONFLICT (content): Merge conflict in notes.txt

# edit the file: keep the right lines, delete the markers
# <<<<<<< HEAD
# =======
# >>>>>>> feedback

git add notes.txt
git commit -m "Resolve merge conflict"`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "A conflict is not an error. Git is asking which version to keep and cannot guess. If it gets messy, `git merge --abort` puts everything back.",
      },
    ],
    exercises: [
      {
        id: "git-merge",
        title: "Merge the branch",
        task: "You are on **main** and the **feedback** branch is ready. Merge it into the branch you are on.",
        accept: ["git merge feedback"],
        result: "Fast-forward\n notes.txt | 4 ++++\n 1 file changed, 4 insertions(+)",
        hints: [
          "The command is the noun for what you are doing: merge.",
          "You merge a branch **into** the current one, so no destination flag is needed.",
          "`git merge feedback`",
        ],
        solution: "git merge feedback",
      },
    ],
  },
  {
    slug: "git-undo",
    module: "git-recovery",
    title: "Undo: clean up without losing work",
    summary:
      "Discard a bad edit, unstage a file, revert a published commit, or shelve work for later.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "Undo in Git depends on **where** the change is. Pick the row that matches the situation, and prefer the least destructive option.",
      },
      {
        kind: "list",
        items: [
          "**Unstaged edit** you want gone → `git restore notes.txt`",
          "**Staged** file you want out of the snapshot → `git restore --staged notes.txt`",
          "**Local commit** not shared yet → `git reset --soft HEAD~1` keeps the changes",
          "**Published commit** → `git revert <hash>` makes a new commit that undoes it",
          "**Half-finished work** → `git stash` then `git stash pop` later",
        ],
      },
      {
        kind: "code",
        lang: "sh",
        caption: "The safe undo",
        code: `git restore notes.txt          # throw the edit away
git restore --staged notes.txt # keep the edit, unstage it

git revert 1a2b3c4             # new commit that reverses an old one
git stash                      # shelve everything for later

git stash pop                  # bring it back`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`git reset --hard` deletes uncommitted work and moves the branch. There is no undo for files it discards. Use it only on local history you do not need.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "`git reflog` remembers where `HEAD` has been, even after a reset. It is the safety net when you think a commit is lost.",
      },
    ],
    exercises: [
      {
        id: "git-restore-file",
        title: "Throw away one edit",
        task: "You made a mess of **notes.txt** but have not staged it. Discard the unstaged changes in that file.",
        accept: ["git restore notes.txt", "git checkout -- notes.txt"],
        result: "Updated 1 path from the index",
        hints: [
          "The modern command for file changes is `git restore`.",
          "It takes the path to the file you want to reset.",
          "`git restore notes.txt`",
        ],
        solution: "git restore notes.txt",
      },
    ],
  },
  {
    slug: "git-remote",
    module: "git-recovery",
    title: "Remotes: sharing a repository",
    summary:
      "A remote is a named URL. Add one, push your branch, and pull other people's commits.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "A **remote** is a name for a repository hosted somewhere else — another folder, a company server, or a hosting service. `origin` is the conventional name for the main one.",
      },
      {
        kind: "code",
        lang: "sh",
        caption: "Connect, push, pull",
        code: `git remote add origin git@example.com:you/notes.git

git push -u origin main     # first push, remember the pairing
git push                    # afterwards

git pull                    # fetch + merge the remote branch
git clone git@example.com:you/notes.git  # copy a repository`,
      },
      {
        kind: "p",
        text: "`-u` sets the **upstream**: it tells the local branch which remote branch it belongs to. After that, plain `git push` and `git pull` know where to go.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "GitHub is a hosting service for remotes, not a different kind of Git. The same commands work with GitLab, Bitbucket or a server in a cupboard. Creating the repository and signing in happen on those services — this topic stops at the Git commands.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "`git pull --rebase` replays your local commits on top of the remote ones instead of creating a merge commit. It keeps shared history linear; never rebase commits someone else already pulled.",
      },
    ],
    exercises: [
      {
        id: "git-push-upstream",
        title: "Publish main",
        task: "Push your local **main** branch to the remote **origin** and set it as the upstream branch, in one command.",
        accept: [
          "git push -u origin main",
          "git push --set-upstream origin main",
        ],
        result: "Branch 'main' set up to track 'origin/main'.",
        hints: [
          "`git push` can take a remote name and a branch name.",
          "The flag that sets the upstream is `-u` (or `--set-upstream`).",
          "`git push -u origin main`",
        ],
        solution: "git push -u origin main",
      },
    ],
  },
];
