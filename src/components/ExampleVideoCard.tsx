import { Play } from 'lucide-react';
import type { ExampleVideo } from '@/types';

interface ExampleVideoCardProps {
  video: ExampleVideo;
  onClick: () => void;
}

export function ExampleVideoCard({ video, onClick }: ExampleVideoCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-xl overflow-hidden border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10"
    >
      {/* Video Cover - 9:16 vertical aspect ratio */}
      <div className="relative aspect-[9/16] overflow-hidden">
        <img
          src={video.coverUrl}
          alt={video.videoTypeLabel}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Text overlay with dark transparent background */}
        <div className="absolute inset-x-0 bottom-0 bg-background/80 backdrop-blur-sm p-3 space-y-1">
          {/* Title */}
          <h4 className="text-sm font-medium text-foreground line-clamp-1">
            {video.productCategory}素材：{video.videoTypeLabel}
          </h4>
          
          {/* Description */}
          <p className="text-xs text-muted-foreground line-clamp-2">
            {video.tags?.join('、')}
          </p>
        </div>

        {/* Play Button - center */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-background/60 backdrop-blur-sm border border-foreground/20 flex items-center justify-center">
            <Play className="w-5 h-5 text-foreground ml-0.5" fill="currentColor" />
          </div>
        </div>
      </div>
    </div>
  );
}
