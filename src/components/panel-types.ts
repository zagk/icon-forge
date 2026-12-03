import type { IconColors, IconSpec, IconStyle } from '../core/types';

export interface PanelProps {
  spec: IconSpec;
  update: (patch: Partial<IconSpec>) => void;
  updateColors: (patch: Partial<IconColors>) => void;
  updateStyle: (patch: Partial<IconStyle>) => void;
}
