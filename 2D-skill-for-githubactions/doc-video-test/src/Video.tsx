import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import {
  BlueprintBuildScene,
  DinerBoothScene,
  JensenCloseUpScene,
  OfficeTwoShotScene,
  TitleHeroScene,
} from './sets/LayeredSets';
import { BlackTextCard } from './ui/Overlays';
import beats from './beats.json';

const BeatWrapper: React.FC<{
  children: (localFrame: number) => React.ReactNode;
}> = ({ children }) => {
  const localFrame = useCurrentFrame(); // inside Sequence, useCurrentFrame returns local frame!
  return <>{children(localFrame)}</>;
};

export const DocTestVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#000000', position: 'relative' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('voiceover.wav')} />

      {/* Beat 1: 0..51 (1.70s) - Denny's Diner Booth */}
      <Sequence from={beats[0].fromFrame} durationInFrames={beats[0].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <DinerBoothScene
              localFrame={localFrame}
              globalFrame={globalFrame}
              durationFrames={beats[0].durationFrames}
            />
          )}
        </BeatWrapper>
      </Sequence>

      {/* Beat 2: 51..96 (1.50s) - Black Text Card [CARD] */}
      <Sequence from={beats[1].fromFrame} durationInFrames={beats[1].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <BlackTextCard
              text="Six hundred dollars total."
              localFrame={localFrame}
              typeDurationFrames={34}
            />
          )}
        </BeatWrapper>
      </Sequence>

      {/* Beat 3: 96..165 (2.30s) - Blueprint Insert + Staged Object Build */}
      <Sequence from={beats[2].fromFrame} durationInFrames={beats[2].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <BlueprintBuildScene
              localFrame={localFrame}
              durationFrames={beats[2].durationFrames}
            />
          )}
        </BeatWrapper>
      </Sequence>

      {/* Beat 4a: 165..203 (1.27s) - Skit Two-Shot Profile */}
      <Sequence from={beats[3].fromFrame} durationInFrames={beats[3].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <OfficeTwoShotScene
              localFrame={localFrame}
              globalFrame={globalFrame}
              durationFrames={beats[3].durationFrames}
            />
          )}
        </BeatWrapper>
      </Sequence>

      {/* Beat 4b: 203..254 (1.70s) - Skit Earned Close-up + Reaction Hold */}
      <Sequence from={beats[4].fromFrame} durationInFrames={beats[4].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <JensenCloseUpScene
              localFrame={localFrame}
              globalFrame={globalFrame}
              durationFrames={beats[4].durationFrames}
            />
          )}
        </BeatWrapper>
      </Sequence>

      {/* Beat 5: 254..300 (1.53s) - [TITLE] over Live Hero Scene */}
      <Sequence from={beats[5].fromFrame} durationInFrames={beats[5].durationFrames}>
        <BeatWrapper>
          {(localFrame) => (
            <TitleHeroScene
              localFrame={localFrame}
              globalFrame={globalFrame}
              durationFrames={beats[5].durationFrames}
            />
          )}
        </BeatWrapper>
      </Sequence>
    </div>
  );
};
