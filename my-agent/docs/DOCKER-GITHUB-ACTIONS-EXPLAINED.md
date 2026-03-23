# Understanding Docker + GitHub Actions Architecture

*A guide to how thepopebot uses Docker containers on GitHub Actions for autonomous agent workflows*

---

## Table of Contents

1. [Docker vs Virtual Machines](#docker-vs-virtual-machines)
2. [What is GitHub Actions?](#what-is-github-actions)
3. [How Docker Runs on GitHub Actions](#how-docker-runs-on-github-actions)
4. [thepopebot's Specific Workflow](#thepopebots-specific-workflow)
5. [Why This Architecture?](#why-this-architecture)
6. [Visual Summary](#visual-summary)

---

## Docker vs Virtual Machines

### Virtual Machine (VM)

```
┌─────────────────────────────────────┐
│  VM (like a whole separate computer)│
│  ┌──────────────────────────────┐   │
│  │  Full OS (Windows/Linux)     │   │
│  │  - Kernel                    │   │
│  │  - Drivers                   │   │
│  │  - System libraries          │   │
│  │  - Your app                  │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Characteristics:**
- Boots a complete operating system
- Requires GBs of RAM and disk space
- Slower to start (minutes)
- Complete isolation from host
- Heavier resource usage

### Docker Container

```
┌─────────────────────────────────────┐
│  Host OS (Linux)                    │
│  ┌──────────────┐ ┌──────────────┐  │
│  │ Container 1  │ │ Container 2  │  │
│  │ - Your app   │ │ - Your app   │  │
│  │ - Libraries  │ │ - Libraries  │  │
│  └──────────────┘ └──────────────┘  │
│  ← Shares host kernel →             │
└─────────────────────────────────────┘
```

**Characteristics:**
- Shares the host OS kernel
- Requires only MBs of disk space
- Starts in seconds
- Lightweight and efficient
- Process-level isolation

### Analogy

| Concept | VM | Docker |
|---------|----|----|
| Metaphor | Renting a whole apartment building | Renting a room in a shared building |
| Infrastructure | Brings its own walls, plumbing, electricity | Uses the building's shared infrastructure |
| Startup | Building a new house every time | Walking into a pre-furnished room |
| Resources | Heavy (GBs) | Light (MBs) |

---

## What is GitHub Actions?

**GitHub Actions** is a CI/CD (Continuous Integration/Continuous Deployment) platform that allows you to automate workflows directly in your GitHub repository.

### Key Concepts

#### Runner
A **runner** is a virtual machine (VM) that GitHub provides to execute your workflow.

```
┌─────────────────────────────────────────┐
│  GitHub Actions Runner                  │
│  - Ubuntu, Windows, or macOS VM         │
│  - Provided by GitHub                   │
│  - Fresh VM for each workflow run       │
│  - Has common tools pre-installed       │
│  - Automatically cleaned up after run   │
└─────────────────────────────────────────┘
```

#### Workflow
A **workflow** is an automated process defined in YAML files (`.github/workflows/*.yml`)

#### Job
A **job** is a set of steps that execute on the same runner.

#### Step
A **step** is an individual task (run a command, checkout code, etc.)

### Example Workflow Structure

```yaml
# .github/workflows/example.yml
name: My Workflow

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest  # ← GitHub provides this VM
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Run a command
        run: echo "Hello World"
```

---

## How Docker Runs on GitHub Actions

Docker containers run **INSIDE** the GitHub Actions runner (VM). Think of it as:

```
GitHub's Cloud
  └── GitHub Actions Runner (VM) ← GitHub provides this
      └── Docker Container ← You provide this
          └── Your code runs here
```

### The Process

#### 1. GitHub Allocates a Runner

When your workflow triggers, GitHub:
- Allocates a fresh Ubuntu VM (the "runner")
- Installs Docker (already pre-installed on ubuntu-latest)
- Clones your repository
- Starts executing your workflow steps

#### 2. Workflow Pulls Your Docker Image

```yaml
jobs:
  run-agent:
    runs-on: ubuntu-latest
    steps:
      - name: Run Docker container
        run: |
          docker run \
            -e GOOGLE_API_KEY=${{ secrets.AGENT_LLM_GOOGLE_API_KEY }} \
            ghcr.io/yourname/thepopebot:job-latest
```

#### 3. Docker Container Executes

```
┌──────────────────────────────────────────────────────┐
│  GitHub Actions Runner (Ubuntu VM)                   │
│                                                       │
│  ┌────────────────────────────────────────────────┐  │
│  │  Your Docker Container                         │  │
│  │  ┌──────────────────────────────────────────┐  │  │
│  │  │  - Node.js 22                            │  │  │
│  │  │  - Pi coding agent                       │  │  │
│  │  │  - Your repository cloned                │  │  │
│  │  │  - Remotion, Puppeteer, dependencies     │  │  │
│  │  │  - Environment variables from secrets    │  │  │
│  │  └──────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
│                                                       │
└──────────────────────────────────────────────────────┘
```

#### 4. Container Completes and Exits

- Your code finishes running
- Container stops and is removed
- GitHub cleans up the runner VM
- You get the results (files, logs, artifacts, PRs)

### Why Use Docker on GitHub Actions?

**Without Docker:**
```yaml
steps:
  - Install Node.js v22
  - Install Chrome
  - Install Puppeteer
  - Install 100+ other dependencies
  - Configure environment
  - Run your code
```
⏱️ **Takes:** 5-10 minutes every time
⚠️ **Risk:** Environment inconsistencies

**With Docker:**
```yaml
steps:
  - Pull pre-built Docker image
  - Run it
```
⏱️ **Takes:** 30-60 seconds
✅ **Benefit:** Exact same environment every time

---

## thepopebot's Specific Workflow

Here's exactly what happens when you create a video with thepopebot:

### Step 1: You Trigger a Job

**Via Slack:**
```
@Video-Automator-BOT Create video from my-script.md
```

**Via API:**
```bash
curl -X POST https://your-app.com/api/create-job \
  -H "x-api-key: YOUR_KEY" \
  -d '{"job": "Process video script at videos/my-script.md"}'
```

### Step 2: Event Handler Creates a Branch

```
┌─────────────────────────────────────┐
│  Event Handler (Next.js)            │
│  Running on: Your server/local      │
│  Reads: .env file for credentials   │
└─────────────┬───────────────────────┘
              │
              ▼
    Creates Git branch: job/abc123
              │
              ▼
    Pushes to: github.com/you/repo
```

**What gets committed:**
- `logs/abc123/job.md` - The task description for the agent
- Branch name: `job/abc123`

### Step 3: GitHub Actions Detects the Branch

```
GitHub Repository
  │
  ├── Detects: New branch "job/abc123"
  │
  └── Triggers: .github/workflows/run-job.yml
        │
        └── Allocates: Ubuntu VM (GitHub Actions Runner)
```

### Step 4: Runner Pulls Your Docker Image

The workflow executes:

```yaml
# .github/workflows/run-job.yml
jobs:
  run-job:
    runs-on: ubuntu-latest
    steps:
      - name: Pull Docker image
        run: docker pull ghcr.io/yourname/thepopebot:job-latest
```

**Docker image contains:**
- Node.js 22
- Pi coding agent
- Chrome/Chromium (for Puppeteer)
- Git and GitHub CLI
- All dependencies pre-installed

### Step 5: Runner Starts the Container

```yaml
- name: Run agent
  run: |
    docker run \
      -e REPO_URL=${{ github.server_url }}/${{ github.repository }} \
      -e BRANCH=${{ github.ref_name }} \
      -e SECRETS=${{ toJson(secrets.AGENT_*) }} \
      -e LLM_SECRETS=${{ toJson(secrets.AGENT_LLM_*) }} \
      -e GOOGLE_API_KEY=${{ secrets.AGENT_LLM_GOOGLE_API_KEY }} \
      ghcr.io/yourname/thepopebot:job-latest
```

**Environment variables passed:**
- `REPO_URL` - Your GitHub repository URL
- `BRANCH` - The job branch (e.g., `job/abc123`)
- `GOOGLE_API_KEY` - From GitHub secrets
- `ANTHROPIC_API_KEY` - For Claude/Pi
- Other secrets as needed

### Step 6: Inside the Container

The Docker container's `entrypoint.sh` script runs:

```bash
#!/bin/bash

# 1. Clone the repository
git clone $REPO_URL /job
cd /job
git checkout $BRANCH

# 2. Install Pi skills
cd .pi/skills
for skill in */; do
  cd "$skill"
  npm install  # Compile native dependencies for Linux
  cd ..
done

# 3. Build system prompt
cat config/SOUL.md config/AGENT.md > /tmp/SYSTEM.md

# 4. Run Pi agent
pi \
  --system /tmp/SYSTEM.md \
  --task logs/$JOB_ID/job.md \
  --session-dir logs/$JOB_ID

# 5. Pi agent executes:
#    - Reads video script
#    - Generates scenes using Veo, Nano Banana, Remotion
#    - Saves output to scenes/ directory

# 6. Commit results
git add scenes/ logs/
git commit -m "Generated video scenes for job $JOB_ID"
git push origin $BRANCH

# 7. Create pull request
gh pr create \
  --title "Video scenes for $JOB_ID" \
  --body "Automated video generation completed"
```

### Step 7: Agent Uses Your Skills

While running, the Pi agent:

```bash
# Generates video with Veo
node /job/.pi/skills/google-veo/generate-video.js \
  --prompt "Cinematic cityscape at sunset" \
  --duration 8 \
  --output ./scenes/scene_001.mp4

# Generates image with Nano Banana
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Futuristic robot character" \
  --model ultra \
  --output ./images/robot.png

# Renders with Remotion
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_002.mp4 \
  --props '{"sceneData": {"type": "text", "content": "Hello"}}'
```

**External API calls:**
- Veo API (Google Cloud)
- Nano Banana API (Google Cloud)
- Claude API (Anthropic)

### Step 8: Pull Request Created

```
Container finishes
  │
  ├── Commits: scenes/scene_001.mp4, scene_002.mp4, etc.
  │
  └── Creates: Pull request with results
        │
        └── Triggers: notify-pr-complete.yml workflow
              │
              └── Sends: Slack notification
```

### Step 9: Cleanup

```
Container exits (success or failure)
  │
  └── GitHub Actions runner:
        ├── Collects logs and artifacts
        ├── Deletes the container
        └── Deletes the VM
```

**Result:** You get a PR with your generated video scenes!

---

## Why This Architecture?

### Benefits

#### ✅ Consistent Environment
Every job runs in the exact same Docker container with the same dependencies, tools, and configurations. No "works on my machine" issues.

#### ✅ No Local Setup Required
You don't need to install:
- Node.js
- Chrome/Chromium
- Puppeteer
- Pi agent
- 100+ npm packages

Everything runs in the cloud.

#### ✅ Scales Automatically
GitHub provides the compute resources. You can run multiple jobs in parallel without managing servers.

#### ✅ Secure Secrets Management
- Secrets never touch your local machine
- Environment variables are isolated per container
- Secrets are automatically cleaned up after each run

#### ✅ Fast Startup
Pre-built Docker image loads in ~30 seconds instead of 5-10 minutes of dependency installation.

#### ✅ Cost Effective
- GitHub Actions: 2,000 free minutes/month (private repos), unlimited for public
- Docker container: Free to build and host on GHCR
- Only pay for: API calls (Google Cloud, Anthropic)

### Trade-offs

#### ⚠️ GitHub Actions Minutes
Each job consumes GitHub Actions minutes. For heavy usage, you might need GitHub Pro.

#### ⚠️ Build Time
Building the Docker image takes ~5-10 minutes, but you only do this when dependencies change.

#### ⚠️ Cold Start
First run might be slower as GitHub pulls the Docker image. Subsequent runs are faster (cached).

---

## Visual Summary

### Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  YOUR MACHINE                                               │
│                                                              │
│  [Slack] "Generate video from script.md"                   │
│     │                                                        │
│     ▼                                                        │
│  ┌──────────────────────────────────────────┐              │
│  │  Event Handler (Next.js)                 │              │
│  │  - Reads: .env                           │              │
│  │  - Creates: job/abc123 branch            │              │
│  └───────────────┬──────────────────────────┘              │
│                  │                                           │
└──────────────────┼───────────────────────────────────────────┘
                   │ git push
                   ▼
┌─────────────────────────────────────────────────────────────┐
│  GITHUB REPOSITORY                                          │
│                                                              │
│  [Detects] job/abc123 branch created                       │
│     │                                                        │
│     ▼                                                        │
│  [Triggers] .github/workflows/run-job.yml                  │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│  GITHUB ACTIONS CLOUD                                       │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Runner (Ubuntu VM) - FREE from GitHub                 │ │
│  │                                                         │ │
│  │  [Downloads] Docker image from GHCR                    │ │
│  │       │                                                 │ │
│  │       ▼                                                 │ │
│  │  ┌──────────────────────────────────────────────────┐  │ │
│  │  │  Docker Container                                │  │ │
│  │  │                                                   │  │ │
│  │  │  1. Clone repo (job/abc123 branch)              │  │ │
│  │  │  2. Install skill dependencies                  │  │ │
│  │  │  3. Run Pi agent                                │  │ │
│  │  │     │                                            │  │ │
│  │  │     ├─► Read: logs/abc123/job.md               │  │ │
│  │  │     ├─► Parse: video script                    │  │ │
│  │  │     ├─► Call: Google Veo API ────────────┐     │  │ │
│  │  │     ├─► Call: Nano Banana API ───────────┤     │  │ │
│  │  │     ├─► Run: Remotion render              │     │  │ │
│  │  │     └─► Generate: scenes/*.mp4            │     │  │ │
│  │  │  4. Commit results                        │     │  │ │
│  │  │  5. Create PR                             │     │  │ │
│  │  │                                            │     │  │ │
│  │  └────────────────────────────────────────────┼─────┘  │ │
│  │                                                │        │ │
│  └────────────────────────────────────────────────┼────────┘ │
│                                                    │          │
└────────────────────────────────────────────────────┼──────────┘
                                                     │
                                                     ▼
┌─────────────────────────────────────────────────────────────┐
│  EXTERNAL APIS                                              │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Google Cloud │  │   Anthropic  │  │   Other APIs │      │
│  │  - Veo       │  │  - Claude    │  │              │      │
│  │  - Nano 🍌   │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                   │ Results flow back
                   ▼
┌─────────────────────────────────────────────────────────────┐
│  GITHUB REPOSITORY                                          │
│                                                              │
│  [Pull Request Created]                                     │
│  - scenes/scene_001.mp4                                     │
│  - scenes/scene_002.mp4                                     │
│  - logs/abc123/session.jsonl                                │
│                                                              │
│     ▼                                                        │
│  [Triggers] notify-pr-complete.yml                         │
│     │                                                        │
└─────┼────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│  SLACK                                                      │
│                                                              │
│  🎬 Video scenes generated!                                 │
│  - Scene 1: scene_001.mp4                                   │
│  - Scene 2: scene_002.mp4                                   │
│  PR: https://github.com/you/repo/pull/123                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Takeaways

1. **GitHub Actions provides the VM** (the "building")
2. **Docker provides the environment** (the "pre-furnished office")
3. **They work together** - Container runs INSIDE the GitHub Actions VM
4. **Two places for secrets:**
   - `.env` file for Event Handler (local/cloud server)
   - GitHub Secrets for Docker Agent (GitHub Actions)
5. **Benefits:** Fast, consistent, scalable, secure, cost-effective
6. **Result:** Automated video generation with no local infrastructure needed

---

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Documentation](https://docs.docker.com/)
- [thepopebot Documentation](../README.md)
- [Video Workflow Guide](../config/VIDEO_WORKFLOW.md)

---

*Last updated: March 22, 2026*
