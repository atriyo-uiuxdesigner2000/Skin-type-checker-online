import { VerdictLevel } from '../types/skincare';

export interface VerdictStyle {
  label: string;
  shortLabel: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  softBgClass: string;
  iconName: 'check' | 'alert' | 'minus' | 'x' | 'help';
}

export const VERDICT_STYLES: Record<VerdictLevel, VerdictStyle> = {
  Safe: {
    label: 'Safe',
    shortLabel: 'Safe',
    bgClass: 'bg-[#EDF5F0]',
    softBgClass: 'bg-[#F5FAF7]',
    textClass: 'text-[#165B3D]',
    borderClass: 'border-[#B6DAC6]',
    iconName: 'check',
  },
  'Caution (Dose-Dependent)': {
    label: 'Caution: Dose-Dependent',
    shortLabel: 'Caution',
    bgClass: 'bg-[#FEF7E6]',
    softBgClass: 'bg-[#FFFDF5]',
    textClass: 'text-[#8A5300]',
    borderClass: 'border-[#F3D799]',
    iconName: 'alert',
  },
  'Limit Use': {
    label: 'Limit Use',
    shortLabel: 'Limit',
    bgClass: 'bg-[#FDF1EB]',
    softBgClass: 'bg-[#FFF8F4]',
    textClass: 'text-[#9A3412]',
    borderClass: 'border-[#F5C5AE]',
    iconName: 'minus',
  },
  Avoid: {
    label: 'Avoid',
    shortLabel: 'Avoid',
    bgClass: 'bg-[#FDECEC]',
    softBgClass: 'bg-[#FFF7F7]',
    textClass: 'text-[#991B1B]',
    borderClass: 'border-[#F4BDBD]',
    iconName: 'x',
  },
  'Insufficient Evidence': {
    label: 'Insufficient Evidence',
    shortLabel: 'Limited Data',
    bgClass: 'bg-[#F1F3F2]',
    softBgClass: 'bg-[#F8F9F8]',
    textClass: 'text-[#3F4A46]',
    borderClass: 'border-[#D1D7D4]',
    iconName: 'help',
  },
};
