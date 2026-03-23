#!/usr/bin/env node

/**
 * render.js - Render videos using Remotion
 *
 * Usage: node render.js --composition <name> --output <path> [--props <json>]
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    composition: null,
    output: './output-videos/output.mp4',
    props: null,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--composition':
        options.composition = args[++i];
        break;
      case '--output':
        options.output = args[++i];
        break;
      case '--props':
        try {
          options.props = JSON.parse(args[++i]);
        } catch (e) {
          console.error('Error parsing --props JSON:', e.message);
          process.exit(1);
        }
        break;
    }
  }

  return options;
}

// Render video with Remotion
function renderVideo(options) {
  console.log('Rendering with Remotion...');
  console.log(`Composition: ${options.composition}`);
  console.log(`Output: ${options.output}`);
  if (options.props) {
    console.log(`Props: ${JSON.stringify(options.props, null, 2)}`);
  }

  // Create output directory if it doesn't exist
  const outputDir = path.dirname(options.output);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Build the Remotion render command
  const cmd = [
    'npx',
    'remotion',
    'render',
    'videos/src/Root.tsx',  // Entry file
    options.composition,
    options.output,
  ];

  // Add props if provided
  if (options.props) {
    cmd.push('--props', JSON.stringify(JSON.stringify(options.props)));
  }

  try {
    console.log('');
    console.log('Running:', cmd.join(' '));
    console.log('');

    // Execute the Remotion render command
    // Use current directory when running locally, /job when in Docker
    const workDir = fs.existsSync('/job') ? '/job' : process.cwd();
    execSync(cmd.join(' '), {
      cwd: workDir,
      stdio: 'inherit',
    });

    console.log('');
    console.log(`✅ Video rendered successfully`);
    console.log(`Saved to: ${options.output}`);
  } catch (err) {
    console.error('Error rendering video:', err.message);
    process.exit(1);
  }
}

// Main
const options = parseArgs();

if (!options.composition) {
  console.error('Error: --composition is required');
  console.error('');
  console.error('Usage: node render.js --composition <name> --output <path> [--props <json>]');
  console.error('');
  console.error('Options:');
  console.error('  --composition <name>  Composition ID to render (required)');
  console.error('  --output <path>       Output video file (default: ./output.mp4)');
  console.error('  --props <json>        JSON props to pass to composition (optional)');
  console.error('');
  console.error('Example:');
  console.error('  node render.js --composition Scene --output ./video.mp4 \\');
  console.error('    --props \'{"sceneData": {"type": "text", "content": "Hello", "duration": 10}}\'');
  process.exit(1);
}

renderVideo(options);
