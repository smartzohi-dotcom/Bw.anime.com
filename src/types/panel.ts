export type GameTitle = 'FREE FIRE' | 'FREE FIRE MAX';

export type SwitchKey = 'aimbot' | 'exp' | 'antiban';

export type SwitchState = Record<SwitchKey, boolean>;

export interface FloatingSwitchOption {
  key: SwitchKey;
  label: string;
}
