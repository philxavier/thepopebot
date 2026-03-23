import React from 'remotion';
import { AbsoluteFill, useCurrentFrame, interpolate, Img } from 'remotion';

export interface SceneProps {
  sceneData: {
    type: 'text' | 'code' | 'animation' | 'image' | 'video';
    content: string;
    duration: number;
    imageUrl?: string;
    videoUrl?: string;
    animationConfig?: any;
  };
}

export const Scene: React.FC<SceneProps> = ({ sceneData }) => {
  const frame = useCurrentFrame();
  const { type, content, imageUrl, videoUrl } = sceneData;

  // Fade in animation
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const renderContent = () => {
    switch (type) {
      case 'text':
        return (
          <div
            style={{
              fontSize: 60,
              textAlign: 'center',
              padding: 100,
              color: 'white',
            }}
          >
            {content}
          </div>
        );

      case 'code':
        return (
          <pre
            style={{
              fontSize: 24,
              padding: 50,
              backgroundColor: '#1e1e1e',
              color: '#d4d4d4',
              borderRadius: 10,
              margin: 100,
              fontFamily: 'monospace',
            }}
          >
            <code>{content}</code>
          </pre>
        );

      case 'image':
        return imageUrl ? (
          <Img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null;

      case 'animation':
        // Custom animation based on animationConfig
        return (
          <div
            style={{
              fontSize: 80,
              textAlign: 'center',
              color: 'white',
            }}
          >
            {content}
          </div>
        );

      default:
        return <div>{content}</div>;
    }
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
      }}
    >
      {renderContent()}
    </AbsoluteFill>
  );
};
