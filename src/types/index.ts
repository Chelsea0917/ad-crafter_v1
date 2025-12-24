export interface ProductStruct {
  brand_text: string;
  label_text: string[];
  shape: string;
  main_colors: string[];
  material: string;
}

export interface ImageKeywordsResponse {
  keywords: string[];
  product_struct: ProductStruct;
}

export interface DoubaoOptimizeResponse {
  optimized: string;
}

export interface SoraGenerateResponse {
  video_url: string;
  frames: string[];
  deformation_detected: boolean;
  deformation_score: number;
}

export interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  base64?: string;
}

export type VideoType = 
  | 'life_scene'        // 生活场景型
  | 'feature_explain'   // 卖点讲解型
  | 'unboxing'          // 开箱直拍型
  | 'buyer_seller_show' // 买家卖家秀型
  | 'comparison_review' // 测评对比型
  | 'story_drama';      // 剧情演绎型

export interface VideoTypeOption {
  id: VideoType;
  label: string;
  labelZh: string;
  description: string;
  icon: string;
}

export interface GeneratedPrompts {
  chineseScript: string;
  soraPrompt: string;
}

export interface ExampleVideo {
  videoUrl: string;
  coverUrl: string;
  videoType: VideoType;
  videoTypeLabel: string;
  productCategory: string;
  tags?: string[];
  duration: string;
}

export interface AppState {
  step: number;
  images: UploadedImage[];
  videoType: VideoType | null;
  keywords: string[];
  productStruct: ProductStruct | null;
  chineseScript: string;
  soraPrompt: string;
  videoResult: SoraGenerateResponse | null;
  useReferenceImage: boolean;
}
