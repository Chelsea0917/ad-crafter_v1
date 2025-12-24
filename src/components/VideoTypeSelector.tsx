import { cn } from '@/lib/utils';
import { VIDEO_TYPE_OPTIONS } from '@/lib/promptFactory';
import { Check } from 'lucide-react';
import type { VideoType } from '@/types';

interface VideoTypeSelectorProps {
  selected: VideoType | null;
  onSelect: (type: VideoType) => void;
  uploadedImagesCount?: number;
}

export function VideoTypeSelector({ selected, onSelect, uploadedImagesCount = 0 }: VideoTypeSelectorProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {VIDEO_TYPE_OPTIONS.map((option) => {
        const isSelected = selected === option.id;
        
        return (
          <button
            key={option.id}
            onClick={() => onSelect(option.id)}
            className={cn(
              "relative px-3 py-1.5 rounded-md border transition-all text-sm",
              "bg-card hover:bg-card/80 border-border hover:border-primary/50",
              isSelected && "border-primary bg-primary/10"
            )}
          >
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-foreground">
                {option.labelZh}
              </span>
              {isSelected && (
                <Check className="w-3.5 h-3.5 text-primary" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}