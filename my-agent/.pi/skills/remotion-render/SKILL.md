---
name: remotion-render
description: Render videos using Remotion (React-based video generation). Best for code snippets, charts, data visualizations, text animations, and precise animations.
---

# Render Videos with Remotion

Create and render programmatic videos using React components.

## Usage

```bash
node /job/.pi/skills/remotion-render/render.js [OPTIONS]
```

## Options

- `--composition <name>` - Composition ID to render (required)
- `--output <path>` - Output video file path (default: ./output.mp4)
- `--props <json>` - JSON props to pass to the composition (optional)

## Examples

```bash
# Render a simple scene
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/scene1.mp4 \
  --props '{"sceneData": {"type": "text", "content": "Hello World", "duration": 10}}'

# Render a code snippet scene
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/code.mp4 \
  --props '{"sceneData": {"type": "code", "content": "const x = 10;\\nconst y = 20;", "duration": 5}}'

# Render an animation
node /job/.pi/skills/remotion-render/render.js \
  --composition Scene \
  --output ./scenes/animation.mp4 \
  --props '{"sceneData": {"type": "animation", "content": "Animated Title", "duration": 8}}'
```

## Scene Types

### Text Scene
```json
{
  "sceneData": {
    "type": "text",
    "content": "Your text content here",
    "duration": 10
  }
}
```

### Code Scene
```json
{
  "sceneData": {
    "type": "code",
    "content": "const message = 'Hello';\\nconsole.log(message);",
    "duration": 8
  }
}
```

### Image Scene
```json
{
  "sceneData": {
    "type": "image",
    "imageUrl": "/path/to/image.png",
    "duration": 5
  }
}
```

### Animation Scene
```json
{
  "sceneData": {
    "type": "animation",
    "content": "Title Text",
    "duration": 10,
    "animationConfig": {
      "style": "fade-in"
    }
  }
}
```

## Requirements

- Remotion and @remotion/cli installed in the project
- `videos/src/` directory with Root.tsx and Scene.tsx

## When to Use Remotion

✅ **Use Remotion for:**
- Code snippets and syntax highlighting
- Data visualizations (charts, graphs)
- Text animations and kinetic typography
- Precise technical animations
- UI mockups and demos
- Diagrams and flowcharts

❌ **Don't use Remotion for:**
- Cinematic footage (use Veo)
- Realistic scenes with people (use Veo)
- Natural environments (use Veo)
- Complex illustrations (use Imagen)
