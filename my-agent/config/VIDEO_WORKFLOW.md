# Video Creation Workflow Guide

## Overview

This guide explains how to process video scripts and generate YouTube videos using a combination of Remotion (React-based video), Google Veo (cinematic video AI), and Google Imagen (image generation AI).

## Workflow Steps

### 1. Read and Parse the Script

The video script is located at `videos/script-template.md` (or provided by the user). Each scene in the script contains:

- **Duration**: How long the scene lasts
- **Type**: Suggested tool (remotion, veo, or image)
- **Visual**: Description of what should be shown
- **Narration**: Text to display or speak
- **Notes**: Additional instructions

### 2. Analyze Each Scene

For EACH scene, analyze the requirements and choose the best tool:

#### Use Remotion when:
- Scene contains code snippets or syntax highlighting
- Scene needs data visualizations (charts, graphs, diagrams)
- Scene requires precise text animations or kinetic typography
- Scene shows UI mockups or technical demos
- Scene needs exact positioning and timing

#### Use Veo (Google Flow) when:
- Scene needs cinematic footage or camera movements
- Scene depicts realistic environments (landscapes, cityscapes, nature)
- Scene includes people or action sequences
- Scene requires natural lighting and atmosphere
- Scene needs B-roll or establishing shots

#### Use Imagen when:
- Scene needs a high-quality still image
- Remotion's CSS-based images look insufficient
- Scene requires concept art or illustrations
- Scene needs custom backgrounds or scenery
- Scene shows product mockups or character designs

### 3. Generate the Scene

Based on your analysis, use the appropriate skill:

#### For Remotion Scenes

```bash
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_001.mp4 \
  --props '{
    "sceneData": {
      "type": "code",
      "content": "const greeting = \"Hello World\";\\nconsole.log(greeting);",
      "duration": 8
    }
  }'
```

#### For Veo Scenes

```bash
node /job/.pi/skills/google-veo/generate-video.js \
  --prompt "Cinematic drone shot of a futuristic cityscape at sunset with flying cars, warm color grading, slow camera movement" \
  --duration 8 \
  --aspect-ratio 16:9 \
  --output ./scenes/scene_002.mp4
```

#### For Imagen Scenes

```bash
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Futuristic robot character in a tech lab, vibrant blue and orange lighting, concept art style, high detail" \
  --model ultra \
  --aspect-ratio 16:9 \
  --output ./images/scene_003.png
```

If you generate an image, you can then use Remotion to display it as a video scene:

```bash
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_003.mp4 \
  --props '{
    "sceneData": {
      "type": "image",
      "imageUrl": "./images/scene_003.png",
      "duration": 5
    }
  }'
```

### 4. Notify User After Each Scene

After generating each scene, create a notification via Slack. The notification should include:

1. Scene number and description
2. Tool used (Remotion, Veo, or Imagen)
3. File location
4. Request for approval

Example Slack message:

```
🎬 Scene 1 Generated

**Tool**: Remotion
**Description**: Code snippet showing "Hello World" in JavaScript
**Duration**: 8 seconds
**File**: ./scenes/scene_001.mp4

Please review and respond:
✅ APPROVE - Continue to next scene
🔄 REGENERATE - Generate again with the same settings
✏️ FEEDBACK - Provide custom changes

To give feedback, reply with your changes. For example:
"Change the font to something more playful and add a blue background"
```

### 5. Wait for User Approval

After sending the notification, the agent should:

1. **Pause the workflow** and wait for user response
2. Monitor the Slack channel for user input
3. **If approved (✅)**: Continue to the next scene
4. **If regenerate (🔄)**: Regenerate the same scene with the same settings
5. **If feedback (✏️)**: Parse the user's feedback and regenerate with modifications

### 6. Handle Custom Feedback

When the user provides custom feedback like "regenerate but make the sunset more orange and add birds", you should:

1. Parse the feedback to extract changes
2. Update the prompt or props accordingly
3. Regenerate the scene
4. Send a new notification for approval

Example feedback handling:

**Original prompt**: "Cinematic shot of sunset over ocean"

**User feedback**: "Make the sunset more orange and add birds flying"

**Updated prompt**: "Cinematic shot of vibrant orange sunset over ocean with birds flying in the sky"

### 7. Repeat for All Scenes

Continue this process for each scene in the script until all scenes are complete and approved.

### 8. Combine Scenes (Future Enhancement)

Once all scenes are approved, you can combine them into a final video using ffmpeg or Remotion's sequence features.

## Best Practices

### Prompt Engineering for Veo

- Be specific about camera angles and movements
- Include lighting and atmosphere details
- Specify time of day and weather if relevant
- Mention color grading or mood
- Keep prompts under 500 characters

**Good**: "Slow drone shot rising over misty mountain valley at dawn, golden hour lighting, cinematic color grading, peaceful atmosphere"

**Bad**: "Mountains"

### Prompt Engineering for Imagen

- Specify art style or photography type
- Include details about lighting and composition
- Mention quality markers (high detail, professional, etc.)
- Use negative prompts to avoid unwanted elements
- Reference specific artistic styles if needed

**Good**: "Professional product photography of modern smartphone on white marble surface, studio lighting, high detail, commercial quality"

**Bad**: "Phone on table"

### Remotion Scene Design

- Use consistent font families across scenes
- Keep animations subtle and professional
- Ensure text is readable (sufficient contrast)
- Match the overall brand aesthetic
- Use the full scene duration effectively

## Environment Setup

Before running the workflow, ensure:

1. **Google Cloud credentials** are set:
   ```bash
   export GOOGLE_API_KEY="your-api-key-here"
   ```

2. **Remotion is installed** in the project:
   ```bash
   cd /job && npm install
   ```

3. **Slack bot** is configured and accessible

4. **Scene directories** exist:
   ```bash
   mkdir -p scenes images
   ```

## Error Handling

If a scene generation fails:

1. Log the error with details
2. Notify the user via Slack with the error message
3. Ask the user whether to:
   - Retry with the same settings
   - Skip this scene and continue
   - Abort the workflow

## Example Complete Workflow

```bash
# Scene 1: Title card (Remotion)
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_001.mp4 \
  --props '{"sceneData": {"type": "text", "content": "The Future of AI", "duration": 5}}'

# Notify user and wait for approval...

# Scene 2: Cinematic cityscape (Veo)
node /job/.pi/skills/google-veo/generate-video.js \
  --prompt "Futuristic cityscape at night with neon lights, aerial view, cinematic" \
  --duration 8 \
  --output ./scenes/scene_002.mp4

# Notify user and wait for approval...

# Scene 3: Robot illustration (Imagen + Remotion)
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Futuristic AI robot, concept art style, blue and white colors" \
  --model ultra \
  --output ./images/robot.png

node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene_003.mp4 \
  --props '{"sceneData": {"type": "image", "imageUrl": "./images/robot.png", "duration": 6}}'

# Notify user and wait for approval...
```

## Tips for the AI Agent

1. **Always read the full script first** before starting scene generation
2. **Number scenes consistently** (scene_001, scene_002, etc.)
3. **Be explicit in notifications** - clearly state what you generated and why
4. **Handle feedback gracefully** - parse user feedback carefully and apply changes accurately
5. **Keep the user informed** - send updates about what you're doing
6. **Save your work** - commit generated scenes to the repository as you go
