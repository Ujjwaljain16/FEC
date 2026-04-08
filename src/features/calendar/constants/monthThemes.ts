import aprilImage from '@/assets/month-themes/april.svg'
import augustImage from '@/assets/month-themes/august.svg'
import decemberImage from '@/assets/month-themes/december.svg'
import februaryImage from '@/assets/month-themes/february.svg'
import januaryImage from '@/assets/month-themes/january.svg'
import julyImage from '@/assets/month-themes/july.svg'
import juneImage from '@/assets/month-themes/june.svg'
import marchImage from '@/assets/month-themes/march.svg'
import mayImage from '@/assets/month-themes/may.svg'
import novemberImage from '@/assets/month-themes/november.svg'
import octoberImage from '@/assets/month-themes/october.svg'
import septemberImage from '@/assets/month-themes/september.svg'

export interface MonthThemeConfig {
  image: string
  fallbackImage: string
  primary: string
  accent: string
}

const MONTH_IMAGES = [
  '/images/months/jan.webp',
  '/images/months/feb.webp',
  '/images/months/mar.webp',
  '/images/months/apr.webp',
  '/images/months/may.webp',
  '/images/months/jun.webp',
  '/images/months/jul.webp',
  '/images/months/aug.webp',
  '/images/months/sep.webp',
  '/images/months/oct.webp',
  '/images/months/nov.webp',
  '/images/months/dec.webp',
] as const

export const MONTH_THEMES: ReadonlyArray<MonthThemeConfig> = [
  { image: MONTH_IMAGES[0], fallbackImage: januaryImage, primary: '82 126 173', accent: '214 230 248' },
  { image: MONTH_IMAGES[1], fallbackImage: februaryImage, primary: '181 91 140', accent: '249 220 233' },
  { image: MONTH_IMAGES[2], fallbackImage: marchImage, primary: '55 153 101', accent: '214 245 224' },
  { image: MONTH_IMAGES[3], fallbackImage: aprilImage, primary: '60 144 95', accent: '216 243 224' },
  { image: MONTH_IMAGES[4], fallbackImage: mayImage, primary: '38 163 151', accent: '204 243 239' },
  { image: MONTH_IMAGES[5], fallbackImage: juneImage, primary: '47 132 189', accent: '213 237 250' },
  { image: MONTH_IMAGES[6], fallbackImage: julyImage, primary: '76 121 214', accent: '218 232 255' },
  { image: MONTH_IMAGES[7], fallbackImage: augustImage, primary: '116 87 168', accent: '233 224 248' },
  { image: MONTH_IMAGES[8], fallbackImage: septemberImage, primary: '96 126 106', accent: '225 236 225' },
  { image: MONTH_IMAGES[9], fallbackImage: octoberImage, primary: '185 104 48', accent: '251 224 208' },
  { image: MONTH_IMAGES[10], fallbackImage: novemberImage, primary: '126 101 82', accent: '236 226 214' },
  { image: MONTH_IMAGES[11], fallbackImage: decemberImage, primary: '150 96 161', accent: '240 225 243' },
] as const
