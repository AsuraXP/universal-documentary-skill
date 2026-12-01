export type HairStyle =
  | 'shortCrop'
  | 'slick'
  | 'spiky'
  | 'long'
  | 'bob'
  | 'curly'
  | 'bun'
  | 'bald';

export type BaseHatStyle = 'none' | 'cap' | 'hat' | 'helmet' | 'crown';

export type GlassesStyle = 'none' | 'rectangular' | 'round';

export type BaseOutfitStyle =
  | 'casual'
  | 'jacket'
  | 'formal'
  | 'coat'
  | 'robe'
  | 'uniform';

export type ViewAngle = 'front' | 'threeQuarter' | 'side' | 'back';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'concerned'
  | 'deadpan'
  | 'panic';

export type Pose =
  | 'idle'
  | 'talking'
  | 'pointing'
  | 'holding'
  | 'walking'
  | 'sitting'
  | 'shrugging';

export type VisualMode =
  | 'schematic'
  | 'editorial'
  | 'character'
  | 'hybrid3d'
  | 'card';

export type AmbientBedKind =
  | 'none'
  | 'room_tone'
  | 'wind_open'
  | 'water_flow'
  | 'city_rain'
  | 'crowd_murmur'
  | 'electronic_hum'
  | 'fire_crackle';

export type UnderscoreKind =
  | 'none'
  | 'tension_pulse'
  | 'wonder_pad'
  | 'investigative_pluck'
  | 'driving_tech';

export type PiperVoiceName =
  | 'ryan'
  | 'lessac'
  | 'joe'
  | 'amy'
  | 'alan'
  | 'jenny';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  voice?: PiperVoiceName | string;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  hat?: BaseHatStyle;
  glasses?: GlassesStyle;
  outfit: BaseOutfitStyle;
  outfitPrimary: string;
  outfitSecondary: string;
  outfitAccent: string;
}

export interface AudioCue {
  offsetSec: number;
  kind:
    | 'whoosh'
    | 'click'
    | 'typewriter'
    | 'thud'
    | 'chime'
    | 'riser'
    | 'sub_drop'
    | 'ui_pop'
    | 'paper_flip'
    | 'water_splash'
    | 'metallic_ring'
    | 'telemetry_ping'
    | 'radar_sweep'
    | 'lock_chord'
    | 'custom_wav';
  wavPath?: string;
  gain?: number;
  pan?: number;
}

export interface AudioBeatPlan {
  id: string;
  fromFrame: number;
  durationFrames: number;
  words: string;
  voice?: PiperVoiceName | string;
  externalVoiceWav?: string;
  speechOffsetSec?: number;
  visualMode?: VisualMode | string;
  framing?: string;
  ambientBed?: AmbientBedKind;
  underscore?: UnderscoreKind;
  isCard?: boolean;
  is3D?: boolean;
  allowPause?: boolean;
  allowSilence?: boolean;
  allowLongBeat?: boolean;
  allowSettle?: boolean;
  typeDurationFrames?: number;
  sfxCues?: AudioCue[];
}

export interface AudioPlan {
  title: string;
  fps: number;
  width: number;
  height: number;
  sources?: string[];
  ambientBed?: AmbientBedKind;
  underscore?: UnderscoreKind;
  ambientWavPath?: string;
  beats: AudioBeatPlan[];
}
