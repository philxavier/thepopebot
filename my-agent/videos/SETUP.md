# Video Workflow Setup Guide

This guide will walk you through setting up the automated video creation system.

## Prerequisites

- thepopebot project initialized and working
- Slack integration configured (you've already done this!)
- Google Cloud account
- GitHub account with secrets configured

## Step 1: Google Cloud Setup

### Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Note your project ID

### Enable Required APIs

1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Enable these APIs:
   - **Vertex AI API**
   - **Cloud AI Platform API**
3. Wait a few minutes for APIs to be enabled

### Create an API Key

1. Go to [APIs & Services > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click **+ CREATE CREDENTIALS** > **API key**
3. Copy the API key (starts with `AIza...`)
4. (Optional but recommended) Click **RESTRICT KEY**:
   - Under "API restrictions", select "Restrict key"
   - Choose "Vertex AI API"
   - Click **Save**

### Set Up Billing

⚠️ **Important**: Vertex AI requires a billing account to be linked to your project.

1. Go to [Billing](https://console.cloud.google.com/billing)
2. Link a billing account to your project
3. You'll get free credits as a new user

**Cost estimates**:
- Imagen 4: ~$0.02-0.08 per image
- Veo: ~$0.10-0.50 per second of video
- A 60-second video with mixed content: ~$5-15

## Step 2: Configure Environment Variables

### Add to Local .env File

Edit `my-agent/.env` and add:

```bash
# Google Cloud API key for video/image generation
GOOGLE_API_KEY=AIzaXXXXXXXXXXXXXXXXXXXXXXXX
```

### Add to GitHub Secrets (for Agent)

The agent running in Docker needs access to the Google API key:

```bash
cd my-agent
npm run thepopebot set-agent-llm-secret GOOGLE_API_KEY AIzaXXXXXXXXXXXXXXXXXXXXXXXX
```

This makes the key available to the Pi agent as an environment variable during job execution.

## Step 3: Install Dependencies

The video skills are already created, but you may need to install additional dependencies later:

```bash
cd my-agent

# Remotion is already installed
# For future: install Google Cloud SDK if needed
# npm install @google-cloud/vertexai
```

## Step 4: Test the Skills

### Test Remotion (Free, Local)

```bash
cd my-agent

# Create a test directory
mkdir -p test-scenes

# Test rendering a simple text scene
node .pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./test-scenes/test.mp4 \
  --props '{"sceneData": {"type": "text", "content": "Hello World", "duration": 5}}'
```

If this works, you should see:
- Remotion bundling the project
- Rendering progress
- `test.mp4` created in `test-scenes/`

### Test Google Imagen (Requires API Key)

The current implementation is a placeholder. To fully test, you'll need to:

1. Install the Vertex AI SDK: `npm install @google-cloud/vertexai`
2. Update `generate-image.js` to use the actual API
3. Run a test:

```bash
node .pi/skills/google-imagen/generate-image.js \
  --prompt "Beautiful mountain landscape" \
  --output ./test-scenes/test.png
```

### Test Google Veo (Requires API Key)

Similar to Imagen, the current implementation is a placeholder.

## Step 5: Create Your First Video Script

1. Use the example script as a starting point:

```bash
cp videos/example-script.md videos/my-first-video.md
```

2. Edit `my-first-video.md` and customize the scenes

3. Start with Remotion-only scenes first (free to test):

```markdown
### Scene 1
- **Duration**: 5
- **Type**: remotion
- **Visual**: Title card
- **Narration**: "My First Video"
- **Notes**: Bold text, dark background

### Scene 2
- **Duration**: 8
- **Type**: remotion
- **Visual**: Simple text animation
- **Narration**: "This is a test"
- **Notes**: Fade in effect
```

## Step 6: Run the Video Workflow

### Option A: Via Slack (Recommended)

In your Slack channel where the bot is installed:

```
@Video-Automator-BOT Process the video script at videos/my-first-video.md. Follow the VIDEO_WORKFLOW guide. Generate each scene and notify me for approval before continuing.
```

### Option B: Via GitHub (Manual Job Creation)

Create a file at `jobs/my-video.md`:

```markdown
Process the video script at videos/my-first-video.md.

Follow the instructions in config/VIDEO_WORKFLOW.md:
1. Read and parse the script
2. For each scene, choose the best tool (Remotion, Veo, or Imagen)
3. Generate the scene
4. Notify me via Slack for approval
5. Wait for my response before continuing
6. Handle feedback and regeneration requests
7. Continue until all scenes are approved
8. Commit the final scenes to the repository
```

Then push to GitHub to trigger the workflow.

### Option C: Manual Scene-by-Scene

Generate scenes manually for testing:

```bash
# Scene 1: Remotion text
node .pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_001.mp4 \
  --props '{"sceneData": {"type": "text", "content": "My First Video", "duration": 5}}'

# Scene 2: Another Remotion scene
node .pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_002.mp4 \
  --props '{"sceneData": {"type": "text", "content": "This is a test", "duration": 8}}'
```

## Step 7: Approve Scenes in Slack

When the agent generates a scene, you'll get a Slack notification:

```
🎬 Scene 1 Generated

Tool: Remotion
Description: Title card "My First Video"
Duration: 5 seconds
File: ./scenes/scene_001.mp4

Please review and respond:
✅ APPROVE
🔄 REGENERATE
✏️ FEEDBACK
```

**To approve**: Reply with "approve" or react with ✅

**To regenerate**: Reply with "regenerate" or react with 🔄

**To give feedback**:
```
Change the background to blue and increase the font size
```

## Step 8: Download and Use Your Videos

Once all scenes are approved, the agent will:
1. Commit scenes to `scenes/` directory
2. Create a PR with the generated content
3. Notify you when complete

You can then:
- Download the individual scene videos
- Combine them using video editing software
- Upload to YouTube

## Implementing the Full Google Cloud Integration

The current Google Cloud skills are **placeholders**. To fully implement them:

### 1. Install the Vertex AI SDK

```bash
npm install @google-cloud/vertexai
```

### 2. Update google-imagen/generate-image.js

Replace the placeholder implementation with actual Vertex AI API calls. Reference:
- [Imagen API Documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/image/generate-images)
- [Node.js SDK Examples](https://cloud.google.com/vertex-ai/generative-ai/docs/samples/generativeaionvertexai-imagen-generate-image)

### 3. Update google-veo/generate-video.js

Replace the placeholder with Veo API calls. Reference:
- [Veo API Documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/video/generate-videos-from-text)
- [Node.js SDK Examples](https://cloud.google.com/vertex-ai/generative-ai/docs/samples/googlegenaisdk-videogen-with-img)

### 4. Test with Real API Calls

Once implemented, test with a simple prompt:

```bash
# Test Imagen
node .pi/skills/google-imagen/generate-image.js \
  --prompt "A beautiful sunset over mountains" \
  --model fast \
  --output ./test.png

# Test Veo
node .pi/skills/google-veo/generate-video.js \
  --prompt "Slow pan across a city skyline at night" \
  --duration 4 \
  --output ./test.mp4
```

## Troubleshooting

### Remotion Errors

**"Cannot find module 'remotion'"**
```bash
npm install remotion @remotion/cli
```

**"No composition found"**
- Check that `videos/src/Root.tsx` exists
- Verify the composition ID matches

### Google Cloud Errors

**"API key not set"**
- Ensure `GOOGLE_API_KEY` is in `.env`
- For agent jobs, set via `npm run thepopebot set-agent-llm-secret`

**"API not enabled"**
- Go to Google Cloud Console
- Enable Vertex AI API and Cloud AI Platform API

**"Billing not configured"**
- Link a billing account to your Google Cloud project
- New users get free credits

### Slack Notifications Not Appearing

**Check:**
1. Bot is invited to the channel
2. `SLACK_BOT_TOKEN` and `SLACK_SIGNING_SECRET` are correct
3. The agent can access Slack (check permissions)
4. Look for errors in agent logs

### Agent Not Waiting for Approval

This functionality needs to be implemented in the agent workflow logic. The agent should:
1. Send Slack message
2. Poll for response
3. Parse the response (approve/regenerate/feedback)
4. Act accordingly

You may need to add a skill for "wait for Slack response" or build it into the workflow.

## Next Steps

1. ✅ Test Remotion scenes locally
2. ✅ Set up Google Cloud credentials
3. ⬜ Implement full Veo/Imagen API integration
4. ⬜ Create your first video script
5. ⬜ Run the workflow via Slack
6. ⬜ Approve scenes and get your video!

## Resources

- [Video Workflow Guide](../config/VIDEO_WORKFLOW.md) - Detailed agent instructions
- [README](./README.md) - User guide and examples
- [Script Template](./script-template.md) - Template for new videos
- [Example Script](./example-script.md) - Working example

## Need Help?

- Check the [Troubleshooting](#troubleshooting) section
- Review agent logs in `logs/`
- Ask in your Slack channel
- Open an issue on GitHub
