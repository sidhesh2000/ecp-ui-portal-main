import { createTheme } from '@mui/material/styles';

// Create custom theme with new breakpoints
const theme = createTheme({
  breakpoints: {
    values: {
      laptop: 1280,
      desktop: 1440,
      monitorL: 1920,
      monitorXL: 2560,
    },
  },
});

// TypeScript module augmentation to override default breakpoints
declare module '@mui/material/styles' {
  interface BreakpointOverrides {
    xs: false; // removes the `xs` breakpoint
    sm: false;
    md: false;
    lg: false;
    xl: false;
    laptop: true; // adds the `laptop` breakpoint
    desktop: true; // adds the `desktop` breakpoint
    monitorL: true; // adds the `monitorL` breakpoint
    monitorXL: true; // adds the `monitorXL` breakpoint
  }
}

export default theme;