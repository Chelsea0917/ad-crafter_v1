import type { 
  ImageKeywordsResponse, 
  DoubaoOptimizeResponse, 
  SoraGenerateResponse,
  ProductStruct 
} from '@/types';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock image keywords extraction
export async function extractImageKeywords(images: string[]): Promise<ImageKeywordsResponse> {
  await delay(1500); // Simulate processing time
  
  // Mock response based on number of images
  const mockKeywords = [
    '护肤品',
    '精华液',
    '玻璃瓶',
    '白色包装',
    '高端',
    '抗衰老',
    '保湿',
    '透明质感',
    '金色盖子',
    '滴管设计'
  ].slice(0, Math.min(images.length * 2 + 3, 10));

  const mockProductStruct: ProductStruct = {
    brand_text: 'LUMINARA',
    label_text: ['Hydrating Serum', '30ml / 1 fl oz', 'Made in France'],
    shape: '圆柱形玻璃瓶，带滴管盖',
    main_colors: ['透明', '金色', '白色'],
    material: '磨砂玻璃 + 金属泵头'
  };

  return {
    keywords: mockKeywords,
    product_struct: mockProductStruct
  };
}

// Mock Doubao optimization
export async function optimizeWithDoubao(text: string): Promise<DoubaoOptimizeResponse> {
  await delay(1000);
  
  return {
    optimized: text + '\n\n[已通过豆包优化：增强了场景细节和情感表达]'
  };
}

// Mock Sora video generation
export async function generateSoraVideo(
  prompt: string, 
  _referenceImages?: string[]
): Promise<SoraGenerateResponse> {
  await delay(2500); // Simulate longer processing for video
  
  // Mock deformation detection based on prompt length and complexity
  const hasStrictConstraints = prompt.includes('MUST remain identical') || 
                               prompt.includes('consistent geometry');
  const deformationScore = hasStrictConstraints ? 0.12 : 0.35;
  
  return {
    video_url: 'https://example.com/mock_video.mp4',
    frames: [
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&h=300&fit=crop'
    ],
    deformation_detected: deformationScore > 0.25,
    deformation_score: deformationScore
  };
}

// Reserved real API interfaces (for future implementation)
export const API_ENDPOINTS = {
  IMAGE_KEYWORDS: '/api/image-keywords',
  DOUBAO_OPTIMIZE: '/api/doubao-optimize',
  SORA_GENERATE: '/api/sora-generate'
} as const;

// Real API call structure (reserved for future)
export async function callRealAPI<T>(
  endpoint: string, 
  body: Record<string, unknown>
): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body)
  });
  
  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }
  
  return response.json();
}
