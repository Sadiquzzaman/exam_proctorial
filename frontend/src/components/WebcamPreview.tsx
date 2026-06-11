import { useEffect } from 'react';
import { attachStreamToVideo } from '../services/webcam';

interface WebcamPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  label?: string;
  onReady?: () => void;
}

export function WebcamPreview({
  videoRef,
  stream,
  label = 'Live webcam feed',
  onReady,
}: WebcamPreviewProps) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) {
      return;
    }

    attachStreamToVideo(video, stream);

    const handleReady = () => {
      onReady?.();
    };

    video.addEventListener('loadeddata', handleReady);
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      handleReady();
    }

    return () => {
      video.removeEventListener('loadeddata', handleReady);
    };
  }, [onReady, stream, videoRef]);

  const setVideoRef = (node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && stream) {
      attachStreamToVideo(node, stream);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/60">
      <div className="border-b border-white/10 px-4 py-3 text-sm text-slate-300">{label}</div>
      <video
        ref={setVideoRef}
        autoPlay
        muted
        playsInline
        className="aspect-video w-full object-cover"
      />
      {!stream && (
        <p className="px-4 py-3 text-sm text-amber-200">
          Camera access is required before the exam starts.
        </p>
      )}
    </div>
  );
}
