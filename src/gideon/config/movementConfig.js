export const movementConfig = {
  defaultSpeed: 75, // px/second
  desktopSize: {
    width: 84,
    height: 112,
  },
  viewportPadding: 18,
  navbarSafeTop: 84,
  bottomSafePadding: 18,
  protectedMargin: 14,
  minDestinationDistance: 120,
  maxDestinationDistance: 440,
  destinationSampleAttempts: 30,
  arrivalThreshold: 4,
  zIndex: 1100,

  // Elements Gideon avoids overlapping when choosing destinations
  protectedSelectors: [
    'header',
    'nav',
    '[role="dialog"]',
    '[aria-modal="true"]',
    '[data-gideon-protected="true"]',
    'form',
    'input',
    'textarea',
    'select',
    'button',
    'main a[href]',
    'main h1',
    'main h2',
    'article',
  ],
};
