# Video Generation System

Welcome to the automated video creation system! This setup allows you to create professional YouTube videos by providing a script, and the AI agent will generate each scene using the best tool for the job.

## Quick Start

### 1. Set Up Google Cloud Credentials

You need a Google Cloud API key to use Veo (video) and Imagen (images).

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new API key (or use existing one)
3. Enable these APIs:
   - Vertex AI API
   - Cloud AI Platform API
4. Add the API key to your environment:

```bash
# Add to .env file
GOOGLE_API_KEY=your-api-key-here
```

5. Set the API key as a GitHub secret for the agent:

```bash
npm run thepopebot set-agent-llm-secret GOOGLE_API_KEY your-api-key-here
```

### 2. Create Your Video Script

1. Copy [script-template.md](./script-template.md) to a new file:

```bash
cp videos/script-template.md videos/my-video-script.md
```

2. Edit `my-video-script.md` and fill in your scenes

Example:

```markdown
## Video Metadata
- **Title**: Introduction to Machine Learning
- **Duration**: 60 seconds
- **Resolution**: 1920x1080
- **FPS**: 30

## Scenes

### Scene 1
- **Duration**: 5
- **Type**: remotion
- **Visual**: Bold title "Machine Learning 101" with animated underline
- **Narration**: "Welcome to Machine Learning 101"
- **Notes**: Use modern sans-serif font, dark background with gradient

### Scene 2
- **Duration**: 10
- **Type**: veo
- **Visual**: Aerial view of a data center with servers
- **Narration**: "Modern AI runs on massive computing infrastructure"
- **Notes**: Cinematic drone shot, cool blue lighting

### Scene 3
- **Duration**: 8
- **Type**: image
- **Visual**: Detailed illustration of a neural network
- **Narration**: "At the heart of it all are neural networks"
- **Notes**: Use Imagen ultra quality, colorful and vibrant
```

### 3. Start the Video Generation Workflow

Create a job to process your script:

**Via Slack** (if Slack is set up):
```
@Video-Automator-BOT Create video from videos/my-video-script.md
```

**Via API** (with API key):
```bash
curl -X POST https://your-app-url.com/api/create-job \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "job": "Process the video script at videos/my-video-script.md following the VIDEO_WORKFLOW guide. Generate each scene and wait for approval before continuing."
  }'
```

**Via CLI** (manual):
```bash
# In the my-agent directory
npm run thepopebot -- "Process videos/my-video-script.md using VIDEO_WORKFLOW"
```

### 4. Review and Approve Scenes

As the agent generates each scene, you'll receive Slack notifications:

```
🎬 Scene 1 Generated

Tool: Remotion
Description: Title card with "Machine Learning 101"
Duration: 5 seconds
File: ./scenes/scene_001.mp4

Please review and respond:
✅ APPROVE - Continue to next scene
🔄 REGENERATE - Generate again
✏️ FEEDBACK - Provide custom changes
```

**To approve**: React with ✅ or reply "approve"

**To regenerate**: React with 🔄 or reply "regenerate"

**To give feedback**: Reply with your changes:
```
"Change the font to Arial and make the background pure black"
```

### 5. Get the Final Videos

Once all scenes are approved, the agent will:
1. Commit all scene files to the `scenes/` directory
2. Create a pull request with the generated videos
3. Notify you via Slack

Your videos will be at:
- `scenes/scene_001.mp4`
- `scenes/scene_002.mp4`
- `scenes/scene_003.mp4`
- etc.

## Tools Overview

### Remotion (React-based Video)

**Best for:**
- Code snippets
- Data visualizations
- Text animations
- UI mockups
- Precise technical content

**Example use cases:**
- Showing code examples
- Animated charts and graphs
- Kinetic typography
- Screen recordings/mockups

### Veo (Google AI Video)

**Best for:**
- Cinematic footage
- Realistic scenes
- Natural environments
- People and action

**Example use cases:**
- Establishing shots
- B-roll footage
- Nature scenes
- Urban environments
- Product shots with depth

### Imagen (Google AI Images)

**Best for:**
- High-quality still images
- Concept art
- Illustrations
- Custom backgrounds

**Example use cases:**
- Character designs
- Abstract concepts
- Product renders
- Artistic backgrounds
- When Remotion CSS isn't enough

## Advanced Usage

### Customizing Remotion Compositions

Edit [src/Scene.tsx](./src/Scene.tsx) to add new scene types or modify styling.

Example: Add a new "chart" scene type:

```typescript
case 'chart':
  return (
    <div style={{ padding: 50 }}>
      {/* Your chart rendering code */}
    </div>
  );
```

### Combining Multiple Scripts

You can create multiple scripts for different videos:

```
videos/
  intro-video-script.md
  tutorial-1-script.md
  tutorial-2-script.md
```

Process each separately or combine them.

### Manual Scene Generation

You can also generate individual scenes manually:

```bash
# Generate with Remotion
node .pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./test.mp4 \
  --props '{"sceneData": {"type": "text", "content": "Test", "duration": 5}}'

# Generate with Veo
node .pi/skills/google-veo/generate-video.js \
  --prompt "Beautiful sunset" \
  --duration 8 \
  --output ./sunset.mp4

# Generate with Imagen
node .pi/skills/google-imagen/generate-image.js \
  --prompt "Mountain landscape" \
  --model ultra \
  --output ./mountain.png
```

## Troubleshooting

### "GOOGLE_API_KEY not set"

Make sure you've added the API key to both:
1. `.env` file (for local testing)
2. GitHub secrets (for agent jobs): `npm run thepopebot set-agent-llm-secret GOOGLE_API_KEY your-key`

### "Permission denied" when running skills

Make the skill scripts executable:

```bash
chmod +x .pi/skills/*/generate-*.js
chmod +x .pi/skills/*/render.js
```

### Remotion render fails

Make sure Remotion is installed:

```bash
npm install remotion @remotion/cli
```

### Google Cloud API errors

1. Verify your API key is valid
2. Ensure Vertex AI API is enabled in Google Cloud Console
3. Check your billing is set up (Vertex AI requires a billing account)

## Cost Considerations

### Google Cloud Pricing (as of 2026)

- **Imagen 4**: ~$0.02-0.08 per image (varies by quality)
- **Veo**: ~$0.10-0.50 per second of video
- **Vertex AI API calls**: Minimal cost

**Estimated cost for a 60-second video**:
- 10 scenes × mixed tools ≈ $5-15

### Remotion Pricing

- **Free** for local rendering
- Self-hosted, no API costs
- Only costs are compute resources (GitHub Actions minutes)

## Tips for Great Videos

1. **Start with Remotion for titles/text** - It's fast and free
2. **Use Veo sparingly** - It's powerful but expensive. Use for key cinematic moments
3. **Imagen for backgrounds** - Great middle ground for static scenes
4. **Write detailed prompts** - The more specific, the better the results
5. **Iterate with feedback** - Don't hesitate to request changes
6. **Keep scenes short** - 5-10 seconds per scene works well
7. **Plan transitions** - Think about how scenes will flow together

## Example Workflows

### Tutorial Video (Code-Heavy)

```markdown
Scene 1: Remotion title card
Scene 2: Remotion code snippet
Scene 3: Remotion animated diagram
Scene 4: Remotion code snippet
Scene 5: Remotion summary text
```

**Cost**: $0 (all Remotion)
**Time**: 5-10 minutes

### Cinematic Promo Video

```markdown
Scene 1: Veo establishing shot
Scene 2: Imagen hero image
Scene 3: Veo product footage
Scene 4: Remotion text overlay
Scene 5: Veo closing shot
```

**Cost**: $10-20 (Veo + Imagen)
**Time**: 20-30 minutes

### Mixed Content Video

```markdown
Scene 1: Remotion title
Scene 2: Veo B-roll
Scene 3: Remotion statistics
Scene 4: Imagen illustration
Scene 5: Remotion call-to-action
```

**Cost**: $5-10 (balanced mix)
**Time**: 15-20 minutes

## Resources

- [Remotion Documentation](https://www.remotion.dev/docs/)
- [Google Veo Documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/video/overview)
- [Google Imagen Documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/image/overview)
- [Video Workflow Guide](../config/VIDEO_WORKFLOW.md)

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the agent logs in `logs/`
3. Check the Slack notifications for error details
4. Open an issue on GitHub

---

**Ready to create your first video?** Copy the script template and start generating!
