import React from 'react';
import { Composition, Still } from 'remotion';
import { DocTestVideo } from './Video';
import { CharacterSheet } from './scenes/CharacterSheet';
import { Showpiece3DShot } from './scenes/Showpiece3DShot';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DocTestVideo"
        component={DocTestVideo}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Showpiece3DShot"
        component={Showpiece3DShot}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Still
        id="CharacterSheet"
        component={CharacterSheet}
        width={1920}
        height={1080}
      />
    </>
  );
};
