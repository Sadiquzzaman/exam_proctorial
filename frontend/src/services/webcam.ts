export function attachStreamToVideo(
  video: HTMLVideoElement,
  stream: MediaStream,
): void {
  if (video.srcObject !== stream) {
    video.srcObject = stream;
  }

  const play = () => {
    void video.play().catch(() => undefined);
  };

  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
    play();
    return;
  }

  video.onloadedmetadata = play;
}

export function isVideoFrameReady(video: HTMLVideoElement): boolean {
  return video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0;
}
