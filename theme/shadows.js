import { Platform } from 'react-native';

const createShadow = ({ color = '#0F172A', offsetY = 4, opacity = 0.08, radius = 12, elevation = 4 }) =>
  Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: {
      elevation,
    },
    default: {
      boxShadow: `0px ${offsetY}px ${radius}px rgba(15, 23, 42, ${opacity})`,
    },
  });

export const shadows = {
  none: {},
  sm: createShadow({ offsetY: 2, opacity: 0.05, radius: 6, elevation: 2 }),
  md: createShadow({ offsetY: 4, opacity: 0.08, radius: 12, elevation: 4 }),
  lg: createShadow({ offsetY: 8, opacity: 0.1, radius: 20, elevation: 8 }),
  xl: createShadow({ offsetY: 12, opacity: 0.12, radius: 28, elevation: 12 }),
};

export default shadows;
