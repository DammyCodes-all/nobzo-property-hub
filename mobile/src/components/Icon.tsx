import type { StyleProp, ViewStyle } from 'react-native';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import {
  Add01Icon,
  Alert02Icon,
  ArrowLeft01Icon,
  Bathtub01Icon,
  BedIcon,
  Cancel01Icon,
  Delete01Icon,
  EyeIcon,
  EyeOffIcon,
  Home01Icon,
  Image01Icon,
  Location01Icon,
  LockKeyIcon,
  Logout01Icon,
  PencilEdit01Icon,
  Search01Icon,
  UserCheck01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons';

import { colors } from '@/theme';

/**
 * The app's single icon vocabulary: Hugeicons glyphs behind semantic
 * names, so screens never depend on the library's numbered variants.
 * One stroke weight everywhere (1.8) keeps sizes 12–40 coherent.
 */
export type AppIconName =
  | 'search'
  | 'close'
  | 'add'
  | 'back'
  | 'image'
  | 'location'
  | 'edit'
  | 'delete'
  | 'logout'
  | 'user'
  | 'user-check'
  | 'home'
  | 'alert'
  | 'lock'
  | 'eye'
  | 'eye-off'
  | 'bed'
  | 'bath';

const ICONS: Record<AppIconName, IconSvgElement> = {
  search: Search01Icon,
  close: Cancel01Icon,
  add: Add01Icon,
  back: ArrowLeft01Icon,
  image: Image01Icon,
  location: Location01Icon,
  edit: PencilEdit01Icon,
  delete: Delete01Icon,
  logout: Logout01Icon,
  user: UserIcon,
  'user-check': UserCheck01Icon,
  home: Home01Icon,
  alert: Alert02Icon,
  lock: LockKeyIcon,
  eye: EyeIcon,
  'eye-off': EyeOffIcon,
  bed: BedIcon,
  bath: Bathtub01Icon,
};

export interface IconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

export function Icon({
  name,
  size = 18,
  color = colors.inkSecondary,
  strokeWidth = 1.8,
  style,
}: IconProps) {
  return (
    <HugeiconsIcon
      icon={ICONS[name]}
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      style={style}
    />
  );
}
