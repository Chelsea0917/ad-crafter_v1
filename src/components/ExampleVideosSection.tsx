import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ExampleVideoCard } from './ExampleVideoCard';
import { VideoModal } from './VideoModal';
import { Button } from '@/components/ui/button';
import type { ExampleVideo } from '@/types';

// Mock example videos data - expanded for gallery with new video types
const ALL_VIDEOS: ExampleVideo[] = [
  {
    videoUrl: 'https://example.com/video1.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=711&fit=crop',
    videoType: 'life_scene',
    videoTypeLabel: '生活场景型',
    productCategory: '食品饮料',
    tags: ['精华液', '抗衰老', '高端护肤'],
    duration: '10s',
  },
  {
    videoUrl: 'https://example.com/video2.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=711&fit=crop',
    videoType: 'feature_explain',
    videoTypeLabel: '卖点讲解型',
    productCategory: '3C数码',
    tags: ['智能手表', '运动监测'],
    duration: '12s',
  },
  {
    videoUrl: 'https://example.com/video3.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=711&fit=crop',
    videoType: 'unboxing',
    videoTypeLabel: '开箱直拍型',
    productCategory: '时尚美妆',
    tags: ['跑鞋', '透气设计', '轻量化'],
    duration: '8s',
  },
  {
    videoUrl: 'https://example.com/video4.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=711&fit=crop',
    videoType: 'buyer_seller_show',
    videoTypeLabel: '买家卖家秀型',
    productCategory: '时尚美妆',
    tags: ['口红', '持久显色'],
    duration: '15s',
  },
  {
    videoUrl: 'https://example.com/video5.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&h=711&fit=crop',
    videoType: 'comparison_review',
    videoTypeLabel: '测评对比型',
    productCategory: '个人护理',
    tags: ['淡香', '送礼优选'],
    duration: '10s',
  },
  {
    videoUrl: 'https://example.com/video6.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=711&fit=crop',
    videoType: 'story_drama',
    videoTypeLabel: '剧情演绎型',
    productCategory: '个人护理',
    tags: ['面霜', '保湿修护'],
    duration: '12s',
  },
  {
    videoUrl: 'https://example.com/video7.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=711&fit=crop',
    videoType: 'life_scene',
    videoTypeLabel: '生活场景型',
    productCategory: '汽车交通',
    tags: ['篮球鞋', '缓震科技'],
    duration: '9s',
  },
  {
    videoUrl: 'https://example.com/video8.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=711&fit=crop',
    videoType: 'feature_explain',
    videoTypeLabel: '卖点讲解型',
    productCategory: '3C数码',
    tags: ['相机', '拍照神器'],
    duration: '11s',
  },
  {
    videoUrl: 'https://example.com/video9.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=711&fit=crop',
    videoType: 'unboxing',
    videoTypeLabel: '开箱直拍型',
    productCategory: '时尚美妆',
    tags: ['眼影盘', '多色组合'],
    duration: '14s',
  },
  {
    videoUrl: 'https://example.com/video10.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400&h=711&fit=crop',
    videoType: 'buyer_seller_show',
    videoTypeLabel: '买家卖家秀型',
    productCategory: '金融服务',
    tags: ['男士香水', '清新木质'],
    duration: '10s',
  },
  {
    videoUrl: 'https://example.com/video11.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=711&fit=crop',
    videoType: 'comparison_review',
    videoTypeLabel: '测评对比型',
    productCategory: '3C数码',
    tags: ['耳机', '无线蓝牙'],
    duration: '11s',
  },
  {
    videoUrl: 'https://example.com/video12.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=711&fit=crop',
    videoType: 'story_drama',
    videoTypeLabel: '剧情演绎型',
    productCategory: '文化创意',
    tags: ['太阳镜', '时尚潮流'],
    duration: '9s',
  },
  {
    videoUrl: 'https://example.com/video13.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=711&fit=crop',
    videoType: 'life_scene',
    videoTypeLabel: '生活场景型',
    productCategory: '平台推广',
    tags: ['头戴耳机', '降噪功能'],
    duration: '13s',
  },
  {
    videoUrl: 'https://example.com/video14.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=711&fit=crop',
    videoType: 'feature_explain',
    videoTypeLabel: '卖点讲解型',
    productCategory: '食品饮料',
    tags: ['咖啡豆', '手冲咖啡'],
    duration: '12s',
  },
  {
    videoUrl: 'https://example.com/video15.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=711&fit=crop',
    videoType: 'unboxing',
    videoTypeLabel: '开箱直拍型',
    productCategory: '手工 DIY',
    tags: ['背包', '户外旅行'],
    duration: '10s',
  },
];

// Category tabs - '最新' shows all, others filter by productCategory
const CATEGORIES = ['最新', '食品饮料', '汽车交通', '时尚美妆', '3C数码', '金融服务', '个人护理', '文化创意', '平台推广', '手工 DIY'];
const ITEMS_PER_PAGE = 10; // 2 rows × 5 items

export function ExampleVideosSection() {
  const [selectedVideo, setSelectedVideo] = useState<ExampleVideo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('最新');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter videos by category
  const filteredVideos = useMemo(() => {
    if (activeCategory === '最新') {
      return ALL_VIDEOS;
    }
    return ALL_VIDEOS.filter((video) => video.productCategory === activeCategory);
  }, [activeCategory]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredVideos.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedVideos = filteredVideos.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleVideoClick = (video: ExampleVideo) => {
    setSelectedVideo(video);
    setIsModalOpen(true);
  };

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setCurrentPage(1); // Reset to first page when changing category
  };

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  return (
    <section className="py-6">
      {/* Section Header - compact */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-foreground">AI素材库</h2>
        
        {/* Category Tabs - inline */}
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                activeCategory === category
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Video Grid - 2 rows */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {displayedVideos.map((video, index) => (
          <ExampleVideoCard
            key={`${activeCategory}-${currentPage}-${index}`}
            video={video}
            onClick={() => handleVideoClick(video)}
          />
        ))}
      </div>

      {/* Empty State */}
      {displayedVideos.length === 0 && (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          该分类暂无作品
        </div>
      )}

      {/* Pagination with page numbers */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="h-8 w-8"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          {/* Page Numbers */}
          {(() => {
            const pages: (number | string)[] = [];
            
            if (totalPages <= 7) {
              // Show all pages if 7 or fewer
              for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
              }
            } else {
              // Always show first page
              pages.push(1);
              
              if (currentPage > 3) {
                pages.push('...');
              }
              
              // Show pages around current page
              const start = Math.max(2, currentPage - 1);
              const end = Math.min(totalPages - 1, currentPage + 1);
              
              for (let i = start; i <= end; i++) {
                pages.push(i);
              }
              
              if (currentPage < totalPages - 2) {
                pages.push('...');
              }
              
              // Always show last page
              pages.push(totalPages);
            }
            
            return pages.map((page, index) => (
              typeof page === 'number' ? (
                <Button
                  key={index}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="h-8 w-8 p-0"
                >
                  {page}
                </Button>
              ) : (
                <span key={index} className="px-1 text-muted-foreground">
                  {page}
                </span>
              )
            ));
          })()}
          
          <Button
            variant="outline"
            size="icon"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="h-8 w-8"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Video Modal - view only */}
      <VideoModal
        video={selectedVideo}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
