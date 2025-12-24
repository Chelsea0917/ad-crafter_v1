import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductInfoForm } from '@/components/ProductInfoForm';
import { VideoTypeSelector } from '@/components/VideoTypeSelector';
import { ImageUploadModal } from '@/components/ImageUploadModal';
import { ExampleVideosSection } from '@/components/ExampleVideosSection';
import type { UploadedImage, VideoType } from '@/types';
import { toast } from 'sonner';

export default function Index() {
  const navigate = useNavigate();
  
  // Product info state
  const [productName, setProductName] = useState('');
  const [sellingPoints, setSellingPoints] = useState<string[]>(['']);
  
  // Video type state
  const [videoType, setVideoType] = useState<VideoType | null>(null);
  
  // Images state
  const [images, setImages] = useState<UploadedImage[]>([]);
  
  // Modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [pendingVideoType, setPendingVideoType] = useState<VideoType | null>(null);

  // Check if form is valid
  const isFormValid = () => {
    const hasProductName = productName.trim().length > 0;
    const hasSellingPoints = sellingPoints.some(point => point.trim().length > 0);
    const hasVideoType = videoType !== null;
    const hasImages = images.length > 0;
    
    return hasProductName && hasSellingPoints && hasVideoType && hasImages;
  };

  // Handle video type click - opens upload modal
  const handleVideoTypeClick = useCallback((type: VideoType) => {
    setPendingVideoType(type);
    setIsUploadModalOpen(true);
  }, []);

  // Handle upload modal confirm
  const handleUploadConfirm = useCallback(() => {
    if (pendingVideoType && images.length > 0) {
      setVideoType(pendingVideoType);
      setIsUploadModalOpen(false);
      toast.success(`已选择「${getVideoTypeLabel(pendingVideoType)}」，上传了图片`);
    }
  }, [pendingVideoType, images.length]);

  // Handle video type selection from example videos
  const handleSelectVideoTypeFromExample = useCallback((type: VideoType) => {
    setPendingVideoType(type);
    setIsUploadModalOpen(true);
  }, []);

  // Handle generate video - navigate to generate page
  const handleGenerateVideo = useCallback(() => {
    if (!isFormValid() || !videoType) {
      toast.error('请填写完整信息');
      return;
    }
    
    // Navigate to generate page with state
    navigate('/generate', {
      state: {
        productName,
        sellingPoints: sellingPoints.filter(p => p.trim()),
        videoType,
        images,
      }
    });
  }, [productName, sellingPoints, videoType, images, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header - more compact */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <h1 className="text-lg font-bold gradient-text">AdVision</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Generation Section - compact */}
      <section className="py-4 md:py-6">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Main headline - smaller */}
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 gradient-text">
              AI商品广告生成
            </h2>
            
            {/* Product Info Form */}
            <ProductInfoForm
              productName={productName}
              onProductNameChange={setProductName}
              sellingPoints={sellingPoints}
              onSellingPointsChange={setSellingPoints}
            />
            
            {/* Video Type Selection - inline with button */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-4">
              <VideoTypeSelector
                selected={videoType}
                onSelect={handleVideoTypeClick}
                uploadedImagesCount={videoType ? images.length : 0}
              />
              <Button 
                size="default"
                className="gap-2 px-6 shrink-0"
                onClick={handleGenerateVideo}
                disabled={!isFormValid()}
              >
                <Sparkles className="w-4 h-4" />
                开始生成
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Example Videos Section - reduce top padding */}
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <ExampleVideosSection />
        </div>
      </div>

      {/* Image Upload Modal */}
      {pendingVideoType && (
        <ImageUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          videoType={pendingVideoType}
          videoTypeLabel={getVideoTypeLabel(pendingVideoType)}
          images={images}
          onImagesChange={setImages}
          onConfirm={handleUploadConfirm}
        />
      )}
    </div>
  );
}

// Helper function
function getVideoTypeLabel(type: VideoType): string {
  const labels: Record<VideoType, string> = {
    life_scene: '生活场景型',
    feature_explain: '卖点讲解型',
    unboxing: '开箱直拍型',
    buyer_seller_show: '买家卖家秀型',
    comparison_review: '测评对比型',
    story_drama: '剧情演绎型',
  };
  return labels[type] || type;
}
