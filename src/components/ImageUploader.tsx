import { useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UploadedImage } from '@/types';

interface ImageUploaderProps {
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}

export function ImageUploader({
  images,
  onImagesChange,
  maxImages = 1
}: ImageUploaderProps) {
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    // 如果 maxImages 为 1，替换现有图片；否则添加
    const file = files[0]; // 只取第一个文件

    const newImage: UploadedImage = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      preview: URL.createObjectURL(file)
    };

    if (maxImages === 1) {
      // 单图模式：清除旧图片的 URL 并替换
      images.forEach(img => URL.revokeObjectURL(img.preview));
      onImagesChange([newImage]);
    } else {
      // 多图模式：添加到列表
      const remainingSlots = maxImages - images.length;
      if (remainingSlots > 0) {
        onImagesChange([...images, newImage]);
      }
    }
  }, [images, maxImages, onImagesChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleRemove = useCallback((id: string) => {
    const imageToRemove = images.find(img => img.id === id);
    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    onImagesChange(images.filter(img => img.id !== id));
  }, [images, onImagesChange]);

  const canAddMore = images.length < maxImages;

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
      {canAddMore && (
        <label
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="upload-zone flex flex-col items-center justify-center min-h-[200px] text-center"
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <p className="text-lg font-medium text-foreground mb-2">
            拖放图片到此处，或点击上传
          </p>
          <p className="text-sm text-muted-foreground">
            支持 JPG, PNG, WEBP 格式
            {maxImages === 1 ? ' • 单张图片' : ` • 最多 ${maxImages} 张 • 已上传 ${images.length} 张`}
          </p>
        </label>
      )}

      {/* Image Thumbnails Grid */}
      {images.length > 0 && (
        <div className={cn(
          "grid gap-4",
          maxImages === 1 ? "grid-cols-1 max-w-xs mx-auto" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        )}>
          {images.map((image, index) => (
            <div
              key={image.id}
              className="image-thumbnail group animate-scale-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <img
                src={image.preview}
                alt={`Uploaded ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <button
                onClick={() => handleRemove(image.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-destructive/90 text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
              >
                <X className="w-4 h-4" />
              </button>
              {maxImages > 1 && (
                <div className="absolute bottom-2 left-2 text-xs font-medium text-foreground/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  #{index + 1}
                </div>
              )}
            </div>
          ))}

          {/* Add More Placeholder (only for multi-image mode) */}
          {canAddMore && maxImages > 1 && (
            <label className={cn(
              "image-thumbnail border-2 border-dashed border-border hover:border-primary/50",
              "flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
            )}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
              <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">添加更多</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
}
