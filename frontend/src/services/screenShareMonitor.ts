type ScreenShareListener = () => void;

const activeTracks = new Set<MediaStreamTrack>();
const listeners = new Set<ScreenShareListener>();
let patchInstalled = false;
let originalGetDisplayMedia:
  | (typeof navigator.mediaDevices)['getDisplayMedia']
  | undefined;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function registerScreenShareTrack(track: MediaStreamTrack): void {
  if (track.readyState === 'ended') {
    return;
  }

  activeTracks.add(track);
  track.addEventListener(
    'ended',
    () => {
      activeTracks.delete(track);
      notifyListeners();
    },
    { once: true },
  );
  notifyListeners();
}

export function isScreenSharingActive(): boolean {
  for (const track of activeTracks) {
    if (track.readyState === 'live') {
      return true;
    }
    activeTracks.delete(track);
  }

  return false;
}

export function subscribeScreenShare(listener: ScreenShareListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function initScreenShareMonitor(): void {
  if (patchInstalled || !navigator.mediaDevices?.getDisplayMedia) {
    return;
  }

  patchInstalled = true;
  originalGetDisplayMedia = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);

  navigator.mediaDevices.getDisplayMedia = async (constraints) => {
    const stream = await originalGetDisplayMedia!(constraints);
    stream.getVideoTracks().forEach(registerScreenShareTrack);
    return stream;
  };
}

export async function probeDisplayCapturePermission(): Promise<boolean> {
  if (!('permissions' in navigator)) {
    return false;
  }

  try {
    const status = await navigator.permissions.query({
      name: 'display-capture' as PermissionName,
    });
    return status.state === 'granted';
  } catch {
    return false;
  }
}

export function resetScreenShareMonitor(): void {
  activeTracks.clear();
  notifyListeners();
}
