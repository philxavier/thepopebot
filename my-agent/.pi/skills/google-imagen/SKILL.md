---
name: google-imagen
description: Generate high-quality images using Google's Imagen 4 model on Vertex AI. Best for still images, concept art, illustrations, and when Remotion CSS is insufficient.
---

# Generate Images with Google Imagen 4

Generate photorealistic or artistic images from text prompts using Google's Imagen 4 model.

## Usage

```bash
node /job/.pi/skills/google-imagen/generate-image.js [OPTIONS]
```

## Options

- `--prompt <text>` - Text description of the image to generate (required)
- `--output <path>` - Output file path (default: ./output.png)
- `--model <name>` - Model variant: standard, ultra, fast (default: standard)
- `--aspect-ratio <ratio>` - Aspect ratio: 1:1, 16:9, 9:16, 4:3, 3:4 (default: 16:9)
- `--negative-prompt <text>` - What to avoid in the image (optional)

## Examples

```bash
# Generate a landscape image
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Beautiful mountain landscape at golden hour, professional photography" \
  --output ./images/background.png

# Generate an illustration with high quality
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Futuristic robot character, vibrant colors, concept art style" \
  --model ultra \
  --aspect-ratio 1:1 \
  --output ./images/robot.png \
  --negative-prompt "blurry, low quality, distorted"

# Fast generation for previews
node /job/.pi/skills/google-imagen/generate-image.js \
  --prompt "Office workspace with laptop and coffee" \
  --model fast \
  --output ./images/preview.png
```

## Model Variants

- **standard** (`imagen-4.0-generate-001`) - Balanced quality and speed
- **ultra** (`imagen-4.0-ultra-generate-001`) - Highest quality, slower
- **fast** (`imagen-4.0-fast-generate-001`) - Faster generation, good quality

## Requirements

- `GOOGLE_API_KEY` environment variable must be set
- Or `GOOGLE_APPLICATION_CREDENTIALS` pointing to service account JSON

## When to Use Imagen

✅ **Use Imagen for:**
- High-quality still images
- Concept art and illustrations
- Backgrounds and scenery
- When Remotion's CSS-based images look insufficient
- Character designs
- Product mockups

❌ **Don't use Imagen for:**
- Animations (use Remotion or Veo)
- Video footage (use Veo)
- Simple text or code (use Remotion)
