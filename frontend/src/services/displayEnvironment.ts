type ScreenDetailsLike = {
  screens: Array<{ width: number; height: number; left: number; top: number }>;
};

export async function hasMultipleDisplays(): Promise<boolean> {
  if ('getScreenDetails' in window) {
    try {
      const details = (await (
        window as Window & { getScreenDetails: () => Promise<ScreenDetailsLike> }
      ).getScreenDetails()) as ScreenDetailsLike;

      if (details.screens.length > 1) {
        return true;
      }
    } catch {
      // Permission denied or API unavailable.
    }
  }

  if ('isExtended' in window.screen && window.screen.isExtended) {
    return true;
  }

  const screenWithAvail = window.screen as Screen & {
    availLeft?: number;
    availTop?: number;
  };

  if (
    typeof screenWithAvail.availLeft === 'number' &&
    typeof screenWithAvail.availTop === 'number' &&
    (screenWithAvail.availLeft !== 0 || screenWithAvail.availTop !== 0)
  ) {
    return true;
  }

  return window.screen.availWidth !== window.screen.width;
}

export async function requestDisplayEnvironmentAccess(): Promise<void> {
  if (!('getScreenDetails' in window)) {
    return;
  }

  try {
    await (window as Window & { getScreenDetails: () => Promise<ScreenDetailsLike> }).getScreenDetails();
  } catch {
    // Best-effort permission prompt for multi-display detection.
  }
}
