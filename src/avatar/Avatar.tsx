import React, { useId } from "react";

import {
  bandaidHex,
  blushHex,
  bodyCircleHex,
  bodyColorHex,
  glassesHex,
  inkHex,
  scarfHex,
  starHex,
  tongueHex,
  topColorHex,
} from "./colors";
import { readAvatarConfig } from "./readAvatarConfig";
import type {
  AvatarAccessory,
  AvatarBlush,
  AvatarConfig,
  AvatarEyes,
  AvatarMouth,
  AvatarShape,
  AvatarTop,
} from "./types";

type AvatarProps = {
  circle?: boolean;
  className?: string;
  config?: unknown;
  style?: React.CSSProperties;
};

const Body = ({ shape, fill }: { fill: string; shape: AvatarShape }) => {
  if (shape === "bean")
    return <ellipse cx="50" cy="56" rx="26" ry="38" fill={fill} />;
  if (shape === "squircle")
    return <rect x="18" y="20" width="64" height="64" rx="22" fill={fill} />;
  if (shape === "cloud")
    return (
      <g fill={fill}>
        <circle cx="32" cy="52" r="18" />
        <circle cx="50" cy="38" r="20" />
        <circle cx="68" cy="52" r="18" />
        <ellipse cx="50" cy="64" rx="32" ry="22" />
      </g>
    );
  if (shape === "drop")
    return (
      <path
        d="M50 16 C50 16 78 46 78 62 C78 78 66 88 50 88 C34 88 22 78 22 62 C22 46 50 16 50 16 Z"
        fill={fill}
      />
    );
  return <circle cx="50" cy="54" r="34" fill={fill} />;
};

const Eyes = ({ eyes }: { eyes: AvatarEyes }) => {
  if (eyes === "oval")
    return (
      <g fill={inkHex}>
        <ellipse cx="38" cy="50" rx="4.2" ry="6" />
        <ellipse cx="62" cy="50" rx="4.2" ry="6" />
      </g>
    );
  if (eyes === "happy")
    return (
      <g fill="none" stroke={inkHex} strokeWidth="3" strokeLinecap="round">
        <path d="M32 52 Q38 45 44 52" />
        <path d="M56 52 Q62 45 68 52" />
      </g>
    );
  if (eyes === "sparkle")
    return (
      <g fill={inkHex}>
        <circle cx="38" cy="50" r="5" />
        <circle cx="62" cy="50" r="5" />
        <circle cx="39.6" cy="48.2" r="1.6" fill="#fff" />
        <circle cx="63.6" cy="48.2" r="1.6" fill="#fff" />
      </g>
    );
  if (eyes === "sleepy")
    return (
      <g fill="none" stroke={inkHex} strokeWidth="3" strokeLinecap="round">
        <path d="M32 51 H44" />
        <path d="M56 51 H68" />
      </g>
    );
  if (eyes === "wink")
    return (
      <g>
        <circle cx="38" cy="50" r="4.4" fill={inkHex} />
        <path
          d="M56 51 Q62 46 68 51"
          fill="none"
          stroke={inkHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    );
  if (eyes === "wide")
    return (
      <g fill={inkHex}>
        <circle cx="38" cy="50" r="6" />
        <circle cx="62" cy="50" r="6" />
        <circle cx="40" cy="48" r="2" fill="#fff" />
        <circle cx="64" cy="48" r="2" fill="#fff" />
      </g>
    );
  return (
    <g fill={inkHex}>
      <circle cx="38" cy="50" r="4.4" />
      <circle cx="62" cy="50" r="4.4" />
    </g>
  );
};

const Mouth = ({ mouth }: { mouth: AvatarMouth }) => {
  if (mouth === "grin")
    return (
      <path
        d="M38 64 Q50 76 62 64"
        fill="none"
        stroke={inkHex}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  if (mouth === "small")
    return <ellipse cx="50" cy="66" rx="4" ry="2.4" fill={inkHex} />;
  if (mouth === "o")
    return (
      <ellipse
        cx="50"
        cy="67"
        rx="5"
        ry="6"
        fill="none"
        stroke={inkHex}
        strokeWidth="3"
      />
    );
  if (mouth === "cat")
    return (
      <path
        d="M40 64 Q45 70 50 64 Q55 70 60 64"
        fill="none"
        stroke={inkHex}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  if (mouth === "frown")
    return (
      <path
        d="M40 70 Q50 62 60 70"
        fill="none"
        stroke={inkHex}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  if (mouth === "tongue")
    return (
      <g>
        <path
          d="M38 64 Q50 74 62 64"
          fill="none"
          stroke={inkHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="50" cy="72" rx="4.5" ry="5" fill={tongueHex} />
      </g>
    );
  return (
    <path
      d="M40 64 Q50 72 60 64"
      fill="none"
      stroke={inkHex}
      strokeWidth="3"
      strokeLinecap="round"
    />
  );
};

const Blush = ({ blush }: { blush: AvatarBlush }) => {
  if (blush === "none") return null;
  let opacity = 0.35;
  if (blush === "strong") opacity = 0.6;
  return (
    <g fill={blushHex} opacity={opacity}>
      <ellipse cx="30" cy="60" rx="6" ry="3.4" />
      <ellipse cx="70" cy="60" rx="6" ry="3.4" />
    </g>
  );
};

const Top = ({ color, top }: { color: string; top: AvatarTop }) => {
  if (top === "none") return null;
  if (top === "sprout")
    return (
      <g>
        <path
          d="M50 28 V18"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="43" cy="16" rx="7" ry="4" fill={color} transform="rotate(-30 43 16)" />
        <ellipse cx="57" cy="16" rx="7" ry="4" fill={color} transform="rotate(30 57 16)" />
      </g>
    );
  if (top === "tuft")
    return <path d="M42 28 Q50 12 58 28 Z" fill={color} />;
  if (top === "bangs")
    return (
      <path
        d="M20 46 C22 24 36 16 50 16 C64 16 78 24 80 46 C72 34 62 30 50 30 C38 30 28 34 20 46 Z"
        fill={color}
      />
    );
  if (top === "puff")
    return (
      <g fill={color}>
        <circle cx="34" cy="30" r="12" />
        <circle cx="50" cy="22" r="14" />
        <circle cx="66" cy="30" r="12" />
      </g>
    );
  if (top === "bun")
    return (
      <g fill={color}>
        <path d="M24 42 C28 24 40 18 50 18 C60 18 72 24 76 42 C68 32 60 28 50 28 C40 28 32 32 24 42 Z" />
        <circle cx="50" cy="16" r="9" />
      </g>
    );
  if (top === "beanie")
    return (
      <g>
        <path
          d="M22 44 C24 22 36 14 50 14 C64 14 76 22 78 44 Z"
          fill={color}
        />
        <rect x="20" y="40" width="60" height="8" rx="4" fill={color} />
        <circle cx="50" cy="14" r="4" fill={color} />
      </g>
    );
  if (top === "bow")
    return (
      <g fill={color}>
        <path d="M50 26 L34 16 Q28 26 34 34 Z" />
        <path d="M50 26 L66 16 Q72 26 66 34 Z" />
        <circle cx="50" cy="26" r="4.5" />
      </g>
    );
  if (top === "ears")
    return (
      <g fill={color}>
        <path d="M24 40 L30 16 L44 34 Z" />
        <path d="M76 40 L70 16 L56 34 Z" />
      </g>
    );
  return (
    <path
      d="M28 40 C30 22 42 16 54 18 C48 28 46 36 58 42 C46 36 36 36 28 40 Z"
      fill={color}
    />
  );
};

const Accessory = ({ accessory }: { accessory: AvatarAccessory }) => {
  if (accessory === "none") return null;
  if (accessory === "glasses")
    return (
      <g fill="none" stroke={glassesHex} strokeWidth="2.4">
        <circle cx="38" cy="50" r="9" />
        <circle cx="62" cy="50" r="9" />
        <path d="M47 50 H53" />
      </g>
    );
  if (accessory === "sunglasses")
    return (
      <g>
        <rect x="27" y="44" width="20" height="12" rx="4" fill={glassesHex} />
        <rect x="53" y="44" width="20" height="12" rx="4" fill={glassesHex} />
        <path d="M47 50 H53" stroke={glassesHex} strokeWidth="2.4" />
      </g>
    );
  if (accessory === "headphones")
    return (
      <g>
        <path
          d="M24 50 C24 28 76 28 76 50"
          fill="none"
          stroke={glassesHex}
          strokeWidth="4"
        />
        <rect x="18" y="46" width="10" height="16" rx="4" fill={glassesHex} />
        <rect x="72" y="46" width="10" height="16" rx="4" fill={glassesHex} />
      </g>
    );
  if (accessory === "bandaid")
    return (
      <g transform="rotate(-20 70 62)">
        <rect x="62" y="58" width="16" height="8" rx="3" fill={bandaidHex} />
        <circle cx="70" cy="62" r="1.4" fill="#D7B48A" />
      </g>
    );
  if (accessory === "star")
    return (
      <path
        d="M74 28 L76.2 33.2 L82 33.6 L77.6 37.2 L79 42.8 L74 39.6 L69 42.8 L70.4 37.2 L66 33.6 L71.8 33.2 Z"
        fill={starHex}
      />
    );
  return (
    <path
      d="M24 74 C34 82 66 82 76 74 L74 82 C64 90 36 90 26 82 Z"
      fill={scarfHex}
    />
  );
};

function Avatar({ circle, className, config, style }: AvatarProps) {
  const clipId = useId();
  const resolved: AvatarConfig = readAvatarConfig(config);
  const bodyFill = bodyColorHex[resolved.bodyColor];
  const circleFill = bodyCircleHex[resolved.bodyColor];
  const hairFill = topColorHex[resolved.topColor];

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      {circle && (
        <>
          <defs>
            <clipPath id={clipId}>
              <circle cx="50" cy="50" r="50" />
            </clipPath>
          </defs>
          <circle cx="50" cy="50" r="50" fill={circleFill} />
        </>
      )}
      <g clipPath={circle ? `url(#${clipId})` : undefined}>
        <Top color={hairFill} top={resolved.top} />
        <Body shape={resolved.shape} fill={bodyFill} />
        <Blush blush={resolved.blush} />
        <Eyes eyes={resolved.eyes} />
        <Mouth mouth={resolved.mouth} />
        <Accessory accessory={resolved.accessory} />
      </g>
    </svg>
  );
}

export default Avatar;
