import React from 'react';
import {Composition} from 'remotion';
import {TitleSting, DURATION, FPS, WIDTH, HEIGHT} from './TitleSting';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="TitleSting"
    component={TitleSting}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={DURATION}
  />
);
