import { X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/ImageUploader';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { UploadedImage, VideoType } from '@/types';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoType: VideoType;
  videoTypeLabel: string;
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  onConfirm: () => void;
}

export function ImageUploadModal({
  isOpen,
  onClose,
  videoType,
  videoTypeLabel,
  images,
  onImagesChange,
  onConfirm,
}: ImageUploadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-3">
            <span className="text-2xl">
              {videoType === 'life_scene' && '🏠'}
              {videoType === 'feature_explain' && '💡'}
              {videoType === 'unboxing' && '📦'}
              {videoType === 'buyer_seller_show' && '🛍️'}
              {videoType === 'comparison_review' && '⚖️'}
              {videoType === 'story_drama' && '🎬'}
            </span>
            {videoTypeLabel}
          </DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            上传 1 张商品图片，支持 JPG、PNG、WEBP 格式
          </p>
          <ImageUploader
            images={images}
            onImagesChange={onImagesChange}
            maxImages={1}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            variant="default"
            onClick={onConfirm}
            disabled={images.length === 0}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            确认选择
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
