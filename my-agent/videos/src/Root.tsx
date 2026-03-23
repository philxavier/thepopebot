import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Scene } from './Scene';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scene"
        component={Scene}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          sceneData: {
            type: 'text',
            content: 'Sample scene content',
            duration: 10,
          },
        }}
      />
    </>
  );
};

registerRoot(RemotionRoot);
