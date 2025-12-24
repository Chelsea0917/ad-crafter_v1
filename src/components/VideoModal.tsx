import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { ExampleVideo } from '@/types';

interface VideoModalProps {
  video: ExampleVideo | null;
  isOpen: boolean;
  onClose: () => void;
}

export function VideoModal({ video, isOpen, onClose }: VideoModalProps) {
  if (!isOpen || !video) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg glass-card-elevated overflow-hidden animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
        >
          <X className="w-4 h-4 text-foreground" />
        </button>

        {/* Video Player */}
        <div className="relative aspect-[9/16] max-h-[70vh] bg-secondary">
          <video
            src={video.videoUrl}
            poster={video.coverUrl}
            controls
            autoPlay
            loop
            className="w-full h-full object-contain"
          />
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-muted-foreground border-border">
              {video.productCategory}
            </Badge>
            <span className="text-sm text-muted-foreground">{video.duration}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
