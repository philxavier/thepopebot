---
name: google-veo
description: Generate cinematic videos using Google's Veo model on Vertex AI. Best for realistic scenes, natural environments, people, and camera movements.
---

# Generate Video with Google Veo

Generate high-quality videos from text prompts using Google's Veo model.

## Usage

```bash
node /job/.pi/skills/google-veo/generate-video.js [OPTIONS]
```

## Options

- `--prompt <text>` - Text description of the video to generate (required)
- `--duration <seconds>` - Video duration in seconds (4, 8, or 16) (default: 8)
- `--output <path>` - Output file path (default: ./output.mp4)
- `--aspect-ratio <ratio>` - Aspect ratio: 16:9, 9:16, or 1:1 (default: 16:9)

## Examples

```bash
# Generate an 8-second video
node /job/.pi/skills/google-veo/generate-video.js \
  --prompt "Cinematic drone shot of a futuristic cityscape at sunset with flying cars" \
  --duration 8 \
  --output ./scenes/scene1.mp4

# Generate a vertical video for mobile
node /job/.pi/skills/google-veo/generate-video.js \
  --prompt "Close-up of hands typing on a laptop keyboard" \
  --duration 4 \
  --aspect-ratio 9:16 \
  --output ./scenes/scene2.mp4
```

## Requirements

- `GOOGLE_API_KEY` environment variable must be set
- Or `GOOGLE_APPLICATION_CREDENTIALS` pointing to service account JSON

## When to Use Veo

✅ **Use Veo for:**
- Cinematic footage and camera movements
- Realistic scenes with people
- Natural environments (landscapes, cityscapes, nature)
- Action sequences
- B-roll footage

❌ **Don't use Veo for:**
- Code snippets (use Remotion)
- Data visualizations (use Remotion)
- Text animations (use Remotion)
- Precise technical diagrams (use Remotion or Imagen)
