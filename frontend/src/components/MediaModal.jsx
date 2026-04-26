import { X } from 'lucide-react';
import ReactPlayer from 'react-player';
import { isSoundCloudUrl } from '../utils/media';

export default function MediaModal({ open, media, onClose }) {
  if (!open || !media) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur">
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-slate-900 p-2 text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {media.type === 'photo' && (
          <img src={media.file_url || media.url} alt={media.title} className="max-h-[92vh] w-full object-contain" />
        )}

        {(media.type === 'video' || media.type === 'audio') && (
          <div className="p-6 md:p-8">
            <h3 className="text-2xl font-black text-slate-900">{media.title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">{media.description}</p>
            <div className="mt-6 overflow-hidden rounded-3xl bg-slate-100">
              {media.type === 'audio' && !isSoundCloudUrl(media.file_url || media.url) ? (
                <div className="p-8">
                  <audio controls autoPlay className="w-full" src={media.file_url || media.url} />
                </div>
              ) : (
                <ReactPlayer
                  url={media.file_url || media.url}
                  width="100%"
                  height={media.type === 'audio' ? '140px' : 'min(70vh, 640px)'}
                  controls
                  playing
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
