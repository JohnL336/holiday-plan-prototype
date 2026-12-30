import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'

const icon = (d: string) =>
  function Icon(props: SvgIconProps) {
    return (
      <SvgIcon {...props}>
        <path d={d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </SvgIcon>
    )
  }

export const BackIcon = icon('M20 12H4.5M11 5L4 12L11 19')
export const MicIcon = icon('M6 11a6 6 0 0 0 12 0M12 17v4M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z')
export const MinusIcon = icon('M5 12h14')
export const PlusIcon = icon('M5 12h14M12 5v14')
export const CloseIcon = icon('M6 6l12 12M18 6L6 18')
export const UndoIcon = icon('M8 13L4 9l4-4M4 9h10a5 5 0 0 1 0 10h-3')
export const ShieldIcon = icon('M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.500-7-10V6Z')
export const CheckIcon = icon('M5 12.5L9.500 17L19 7.500')
export const ResetIcon = icon('M3 12a9 9 0 1 0 9-9 9.750 9.750 0 0 0-6.740 2.740L3 8M3 3v5h5')
export const SettingsIcon = icon('M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0')
export const SunIcon = icon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400')
export const MoonIcon = icon('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z')
export const EditIcon = icon('M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19ZM14 6.500l3.500 3.500')
