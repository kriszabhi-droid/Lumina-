import { Settings } from '../context/SettingsContext';

export const triggerHaptic = (settings: Settings, pattern: number | number[] = 10) => {
  if (settings.vibration && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};
