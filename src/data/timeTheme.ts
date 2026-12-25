export interface TimeTheme {
  id: 'morning' | 'afternoon' | 'evening' | 'night';
  label: string;
  waterTop: string;
  waterMid: string;
  waterBottom: string;
  sunbeamColor: string;
  glassTint: string;
  sandTop: string;
  sandBottom: string;
  fireflyAlpha: number;
}

const THEMES: Record<TimeTheme['id'], TimeTheme> = {
  morning: {
    id: 'morning',
    label: '清晨微光',
    waterTop: 'rgba(182, 240, 238, 0.54)',
    waterMid: 'rgba(120, 212, 222, 0.46)',
    waterBottom: 'rgba(78, 158, 182, 0.58)',
    sunbeamColor: 'rgba(255, 244, 206, 0.24)',
    glassTint: 'rgba(255, 252, 240, 0.14)',
    sandTop: '#e7d6b8',
    sandBottom: '#b89f7d',
    fireflyAlpha: 0.05,
  },
  afternoon: {
    id: 'afternoon',
    label: '午后晴空',
    waterTop: 'rgba(164, 236, 246, 0.52)',
    waterMid: 'rgba(92, 196, 224, 0.48)',
    waterBottom: 'rgba(54, 138, 178, 0.62)',
    sunbeamColor: 'rgba(235, 252, 255, 0.22)',
    glassTint: 'rgba(232, 249, 255, 0.12)',
    sandTop: '#e4d3b3',
    sandBottom: '#ae9473',
    fireflyAlpha: 0.0,
  },
  evening: {
    id: 'evening',
    label: '日落金橘',
    waterTop: 'rgba(255, 204, 174, 0.48)',
    waterMid: 'rgba(166, 154, 198, 0.48)',
    waterBottom: 'rgba(78, 92, 146, 0.66)',
    sunbeamColor: 'rgba(255, 198, 132, 0.26)',
    glassTint: 'rgba(255, 222, 196, 0.14)',
    sandTop: '#d7b89c',
    sandBottom: '#937464',
    fireflyAlpha: 0.25,
  },
  night: {
    id: 'night',
    label: '静谧深夜',
    waterTop: 'rgba(84, 142, 188, 0.46)',
    waterMid: 'rgba(42, 86, 136, 0.56)',
    waterBottom: 'rgba(20, 46, 86, 0.74)',
    sunbeamColor: 'rgba(156, 224, 255, 0.14)',
    glassTint: 'rgba(176, 222, 255, 0.1)',
    sandTop: '#8e96a3',
    sandBottom: '#576172',
    fireflyAlpha: 0.85,
  },
};

export function getTimeTheme(date: Date = new Date()): TimeTheme {
  const hour = date.getHours();
  if (hour >= 6 && hour < 11) return THEMES.morning;
  if (hour >= 11 && hour < 17) return THEMES.afternoon;
  if (hour >= 17 && hour < 20) return THEMES.evening;
  return THEMES.night;
}
