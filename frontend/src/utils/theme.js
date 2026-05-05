import { MdDarkMode, MdLocalFireDepartment, MdWaves } from 'react-icons/md'

export const themeModes = [
  {
    id: 'graphite',
    label: 'Graphite',
    description: 'Deep slate workspace with a crisp cobalt edge.',
    Icon: MdDarkMode,
  },
  {
    id: 'tide',
    label: 'Tide',
    description: 'Cool blue-green glass with a calmer surface.',
    Icon: MdWaves,
  },
  {
    id: 'ember',
    label: 'Ember',
    description: 'Warm charcoal tones with coral highlights.',
    Icon: MdLocalFireDepartment,
  },
]

export const themeLabels = themeModes.reduce((accumulator, theme) => {
  accumulator[theme.id] = theme.label
  return accumulator
}, {})
