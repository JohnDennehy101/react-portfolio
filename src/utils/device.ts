import { isMobileOnly, isTablet } from 'react-device-detect'

export type DeviceType = 'mobile' | 'tablet' | 'desktop'

export function getDeviceType(): DeviceType {
  return isMobileOnly ? 'mobile' : isTablet ? 'tablet' : 'desktop'
}

export function deviceSuffix(device: DeviceType): string {
  return device.charAt(0).toUpperCase() + device.slice(1)
}

export function getDeviceId(base: string): string {
  return `${base}${deviceSuffix(getDeviceType())}`
}
