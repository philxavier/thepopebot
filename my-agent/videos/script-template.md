# Video Script Template

## Video Metadata
- **Title**: [Your video title]
- **Duration**: [Approximate total duration in seconds]
- **Resolution**: 1920x1080 (default)
- **FPS**: 30 (default)

## Scenes

### Scene 1
- **Duration**: [seconds]
- **Type**: [remotion|veo|image]
- **Visual**: [Describe what should be shown]
- **Narration**: [Text to be spoken or displayed]
- **Notes**: [Any specific instructions for the AI]

**Example**:
```
Duration: 5
Type: remotion
Visual: Animated title card with text "The Future of AI" fading in
Narration: "Welcome to our deep dive into artificial intelligence"
Notes: Use bold, modern font. Dark background with blue accents.
```

### Scene 2
- **Duration**: [seconds]
- **Type**: [remotion|veo|image]
- **Visual**: [Describe what should be shown]
- **Narration**: [Text to be spoken or displayed]
- **Notes**: [Any specific instructions for the AI]

**Example**:
```
Duration: 10
Type: veo
Visual: Cinematic shot of a futuristic cityscape at sunset
Narration: "Imagine a world where machines think like humans"
Notes: Drone-style camera movement, warm color grading
```

### Scene 3
- **Duration**: [seconds]
- **Type**: [remotion|veo|image]
- **Visual**: [Describe what should be shown]
- **Narration**: [Text to be spoken or displayed]
- **Notes**: [Any specific instructions for the AI]

---

## Agent Decision Guidelines

The AI agent will analyze each scene and choose the best tool:

- **Remotion**: Best for code snippets, charts, data visualizations, text animations, precise animations
- **Veo (Google Flow)**: Best for cinematic footage, realistic scenes, natural environments, people, camera movements
- **Imagen (Gemini)**: Best for high-quality still images, concept art, illustrations, when Remotion CSS is insufficient

## Approval Workflow

After each scene is generated, you'll receive a Slack notification with:
1. Scene preview/thumbnail
2. Scene description
3. Approval buttons: ✅ Approve | 🔄 Regenerate | ✏️ Edit

You can provide custom feedback like:
- "Regenerate but make the sunset more orange"
- "Add birds flying in the background"
- "Change the font to something more playful"
