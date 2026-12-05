import React from 'react';
import {
  AbsoluteFill, Img, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, random, Easing,
  delayRender, continueRender,
} from 'remotion';

export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FPS = 30;
export const DURATION = 12 * FPS; // 12 seconds

const BLUE_FILL = 'linear-gradient(180deg,#ffffff 0%,#cfeaff 30%,#5db4ff 48%,#1747c9 52%,#3f8cff 72%,#bfe4ff 100%)';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const LOGO_ASPECT = 0.9266; // height / width of the logo PNG

const Fonts: React.FC = () => {
  const [handle] = React.useState(() => delayRender('swfx-fonts'));
  React.useEffect(() => {
    const faces = [
      new FontFace('Archivo Black', `url(${staticFile('fonts/ArchivoBlack-Regular.ttf')})`),
      new FontFace('Oswald', `url(${staticFile('fonts/Oswald-Medium.ttf')})`, {weight: '500'}),
    ];
    Promise.all(faces.map((face) => face.load().then((loaded) => document.fonts.add(loaded))))
      .then(() => continueRender(handle))
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [handle]);
  return null;
};


const Starfield: React.FC<{speed?: number}> = ({speed = 1}) => {
  const frame = useCurrentFrame();
  const stars = React.useMemo(() => new Array(260).fill(0).map((_, i) => ({
    a: random('a' + i) * Math.PI * 2,
    d0: random('d' + i),
    s: 0.4 + random('s' + i) * 1.6,
    tw: random('t' + i) * 6,
  })), []);
  return (
    <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
      {stars.map((st, i) => {
        const d = ((st.d0 + frame * 0.0016 * speed * st.s) % 1);
        const r = Math.pow(d, 2.2) * 1600;
        const x = WIDTH / 2 + Math.cos(st.a) * r;
        const y = HEIGHT / 2 + Math.sin(st.a) * r;
        const len = 2 + d * 50 * speed;
        const x2 = WIDTH / 2 + Math.cos(st.a) * (r - len);
        const y2 = HEIGHT / 2 + Math.sin(st.a) * (r - len);
        const o = Math.min(1, d * 3) * (0.55 + 0.45 * Math.sin(frame / 9 + st.tw));
        return (
          <line
            key={i}
            x1={x2}
            y1={y2}
            x2={x}
            y2={y}
            stroke="#dbeeff"
            strokeOpacity={o}
            strokeWidth={0.6 + d * 2.4 * st.s}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

const StreakText: React.FC<{text: string; size: number; delay: number; spacing?: number}> = ({
  text, size, delay, spacing = 18,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - delay;
  const p = spring({frame: f, fps, config: {damping: 18, stiffness: 90, mass: 0.8}});
  const trail = interpolate(f, [0, 14, 40], [1, 1, 0], clamp);
  const scale = interpolate(p, [0, 1], [0.15, 1]);
  const op = interpolate(f, [0, 6], [0, 1], clamp);
  const glint = ((f - 20) % 180) / 40;
  const base: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: '"Archivo Black", "Arial Black", sans-serif',
    fontSize: size,
    letterSpacing: spacing,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };
  return (
    <div style={{position: 'relative', height: size * 1.15, opacity: op, width: '100%'}}>
      {new Array(9).fill(0).map((_, k) => (
        <div
          key={k}
          style={{
            ...base,
            color: '#2f7bff',
            opacity: 0.42 * (1 - k / 9) * trail,
            transform: `scale(${scale * (1 - (k + 1) * 0.07 * trail)})`,
            filter: 'blur(2px)',
          }}
        >
          {text}
        </div>
      ))}
      <div
        style={{
          ...base,
          transform: `scale(${scale})`,
          background: BLUE_FILL,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          WebkitTextStroke: '1.5px rgba(10,30,90,0.9)',
          filter: 'drop-shadow(0 0 14px rgba(70,150,255,0.85)) drop-shadow(0 4px 0 #0a1e5a)',
        }}
      >
        {text}
      </div>
      {glint >= 0 && glint <= 1 ? (
        <div
          style={{
            ...base,
            transform: `scale(${scale})`,
            color: 'rgba(255,255,255,0.9)',
            WebkitMaskImage: `linear-gradient(100deg, transparent ${glint * 140 - 30}%, #000 ${glint * 140 - 15}%, transparent ${glint * 140}%)`,
            maskImage: `linear-gradient(100deg, transparent ${glint * 140 - 30}%, #000 ${glint * 140 - 15}%, transparent ${glint * 140}%)`,
          }}
        >
          {text}
        </div>
      ) : null}
    </div>
  );
};

const Shield: React.FC<{logo: string; width: number; at: number; aspect?: number}> = ({
  logo, width, at, aspect = LOGO_ASPECT,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at;
  const h = width * aspect;
  const p = spring({frame: f, fps, config: {damping: 15, stiffness: 85, mass: 0.9}});
  const scale = interpolate(p, [0, 1], [0.08, 1]);
  const trail = interpolate(f, [0, 12, 34], [1, 1, 0], clamp);
  const flash = interpolate(f, [8, 14, 30], [0, 1, 0], clamp);
  const g = ((f - 20) % 180) / 40;
  const src = staticFile(logo);
  const mask: React.CSSProperties = {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
  };
  const sparkles = [[0.16, 0.12, 0], [0.86, 0.2, 37], [0.5, 0.04, 71], [0.1, 0.55, 103], [0.9, 0.6, 139]];
  return (
    <div style={{position: 'relative', width, height: h, margin: '0 auto'}}>
      <div
        style={{
          position: 'absolute',
          inset: -width * 0.55,
          borderRadius: '50%',
          opacity: flash,
          background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(110,180,255,0.45) 35%, transparent 65%)',
        }}
      />
      {new Array(6).fill(0).map((_, k) => (
        <Img
          key={k}
          src={src}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width,
            height: h,
            opacity: 0.35 * (1 - k / 6) * trail,
            transform: `scale(${scale * (1 - (k + 1) * 0.08 * trail)})`,
            filter: 'blur(2px) brightness(1.4) drop-shadow(0 0 10px #3f8cff)',
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 0, top: 0, width, height: h, transform: `scale(${scale})`}}>
        <Img
          src={src}
          style={{
            width,
            height: h,
            filter: 'drop-shadow(0 0 16px rgba(110,180,255,0.65)) drop-shadow(0 6px 10px rgba(0,0,0,0.6))',
          }}
        />
        {g >= 0 && g <= 1 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              ...mask,
              mixBlendMode: 'screen',
              background: `linear-gradient(115deg, transparent ${g * 160 - 40}%, rgba(255,255,255,0.85) ${g * 160 - 25}%, transparent ${g * 160 - 10}%)`,
            }}
          />
        ) : null}
        {sparkles.map(([sx, sy, ph], i) => {
          const tw = Math.max(0, Math.sin((f + ph) / 11));
          const sz = width * 0.16 * tw * Math.min(1, Math.max(0, f - 14) / 10);
          return (
            <svg
              key={i}
              width={sz}
              height={sz}
              viewBox="-10 -10 20 20"
              style={{
                position: 'absolute',
                left: sx * width - sz / 2,
                top: sy * h - sz / 2,
                transform: `rotate(${f * 1.5}deg)`,
                filter: 'drop-shadow(0 0 4px #bfe4ff)',
                mixBlendMode: 'screen',
              }}
            >
              <path d="M0 -10 L1.6 -1.6 L10 0 L1.6 1.6 L0 10 L-1.6 1.6 L-10 0 L-1.6 -1.6 Z" fill="#ffffff" />
            </svg>
          );
        })}
      </div>
    </div>
  );
};

const LightStreak: React.FC<{y: number; at: number; dur?: number}> = ({y, at, dur = 26}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + dur], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  const x = interpolate(t, [0, 1], [-500, WIDTH + 200], {easing: Easing.inOut(Easing.cubic)});
  const o = Math.sin(t * Math.PI);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: y - 60,
        width: WIDTH,
        height: 120,
        opacity: o,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: x - 400,
          top: 58,
          width: 900,
          height: 4,
          borderRadius: 4,
          background: 'linear-gradient(90deg, transparent, #7fc4ff, #ffffff, #7fc4ff, transparent)',
          filter: 'blur(1px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 60,
          top: 0,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(120,190,255,0.5) 30%, transparent 70%)',
        }}
      />
    </div>
  );
};

export const TitleSting: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [DURATION - 24, DURATION], [1, 0], clamp);
  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const sub = interpolate(frame, [5.4 * FPS, 6.2 * FPS], [0, 1], clamp);
  const shieldShift = interpolate(frame, [2.3 * FPS, 3.4 * FPS], [80, 0], clamp);

  return (
    <AbsoluteFill style={{background: '#02040a', opacity: fadeIn * fadeOut}}>
      <Fonts />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(20,50,120,0.45) 0%, rgba(2,4,10,0.2) 42%, #02040a 75%)',
        }}
      />
      <Starfield speed={1} />
      <AbsoluteFill style={{opacity: 0.14, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
        <Img src={staticFile('grain0.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 150 + shieldShift,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Shield logo="logo_placeholder.png" width={420} at={4} aspect={LOGO_ASPECT} />
        <div style={{marginTop: 28, width: '100%'}}>
          <StreakText text="SWFX" size={150} delay={Math.round(2.4 * FPS)} spacing={22} />
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: 'Oswald, "Arial Narrow", sans-serif',
            fontWeight: 500,
            fontSize: 42,
            letterSpacing: 14,
            color: '#dce9ff',
            opacity: sub,
            transform: `translateY(${(1 - sub) * 22}px)`,
            textShadow: '0 0 18px rgba(60,140,255,0.9)',
          }}
        >
          THE 1978 FILM
        </div>
      </div>

      <LightStreak y={470} at={Math.round(2.2 * FPS)} />
      <LightStreak y={720} at={Math.round(5.6 * FPS)} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.7)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
