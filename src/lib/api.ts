/**
 * 真实 API 调用
 * 连接到本地后端服务器
 */

import type {
  ImageKeywordsResponse,
  DoubaoOptimizeResponse,
  SoraGenerateResponse,
  ProductStruct,
  VideoType
} from '@/types';

// API 基础 URL - 可通过环境变量配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// API 端点
export const API_ENDPOINTS = {
  GENERATE_THEMES: `${API_BASE_URL}/api/generate-themes`,
  GENERATE_SCRIPT: `${API_BASE_URL}/api/generate-script`,
  GENERATE_VIDEO: `${API_BASE_URL}/api/generate-video`,
  VIDEO_STATUS: `${API_BASE_URL}/api/video-status`,
  UPLOAD_IMAGE: `${API_BASE_URL}/api/upload-image`,
  HEALTH: `${API_BASE_URL}/health`,
} as const;

// ==================== 工具函数 ====================

/**
 * 通用 API 调用函数
 */
async function callAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || `API 调用失败: ${response.statusText}`);
  }

  return response.json();
}

// ==================== 主题生成 ====================

export interface GenerateThemesRequest {
  productName: string;
  sellingPoints: string[];
  videoType: VideoType;  // 添加视频类型参数
}

export interface GenerateThemesResponse {
  success: boolean;
  themes?: string;
  error?: string;
}

export async function generateThemes(
  productName: string,
  sellingPoints: string[],
  videoType: VideoType  // 添加视频类型参数
): Promise<GenerateThemesResponse> {
  return callAPI<GenerateThemesResponse>(API_ENDPOINTS.GENERATE_THEMES, {
    method: 'POST',
    body: JSON.stringify({
      productName,
      sellingPoints,
      videoType,  // 传递视频类型
    }),
  });
}

// ==================== 脚本生成 ====================

export interface GenerateScriptRequest {
  productName: string;
  sellingPoints: string[];
  themesContent: string;
  selectedTheme: string;
  videoType: VideoType;
}

export interface GenerateScriptResponse {
  success: boolean;
  script?: string;
  soraPrompt?: string;
  error?: string;
}

export async function generateScript(
  request: GenerateScriptRequest
): Promise<GenerateScriptResponse> {
  return callAPI<GenerateScriptResponse>(API_ENDPOINTS.GENERATE_SCRIPT, {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// ==================== 视频生成 ====================

export interface GenerateVideoRequest {
  soraPrompt: string;
  productName: string;
  productImage?: string; // Base64 编码的图片
}

export interface GenerateVideoResponse {
  success: boolean;
  videoId?: string;
  videoUrl?: string;
  error?: string;
}

export async function generateVideo(
  request: GenerateVideoRequest
): Promise<GenerateVideoResponse> {
  return callAPI<GenerateVideoResponse>(API_ENDPOINTS.GENERATE_VIDEO, {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// ==================== 视频状态查询 ====================

export interface VideoStatusResponse {
  success: boolean;
  status?: string;
  videoUrl?: string;
  error?: string;
}

export async function checkVideoStatus(
  videoId: string
): Promise<VideoStatusResponse> {
  return callAPI<VideoStatusResponse>(`${API_ENDPOINTS.VIDEO_STATUS}/${videoId}`, {
    method: 'GET',
  });
}

/**
 * 轮询查询视频状态直到完成
 */
export async function waitForVideo(
  videoId: string,
  onProgress?: (status: string) => void,
  maxWaitTime: number = 600000, // 10 分钟
  checkInterval: number = 15000 // 15 秒 - 避免触发 API 速率限制
): Promise<string | null> {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitTime) {
    const result = await checkVideoStatus(videoId);

    if (!result.success) {
      throw new Error(result.error || '查询视频状态失败');
    }

    const status = result.status || 'unknown';

    // 通知进度
    if (onProgress) {
      onProgress(status);
    }

    // 完成
    if (status === 'completed' || status === 'succeeded') {
      return result.videoUrl || null;
    }

    // 失败
    if (status === 'failed' || status === 'error') {
      throw new Error('视频生成失败');
    }

    // 等待后重试
    await new Promise(resolve => setTimeout(resolve, checkInterval));
  }

  throw new Error('视频生成超时');
}

// ==================== 图片上传 ====================

export async function uploadImage(file: File): Promise<{ success: boolean; base64: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(API_ENDPOINTS.UPLOAD_IMAGE, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('图片上传失败');
  }

  return response.json();
}

// ==================== 图片转 Base64 ====================

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ==================== 健康检查 ====================

export async function healthCheck(): Promise<{ status: string }> {
  return callAPI<{ status: string }>(API_ENDPOINTS.HEALTH, {
    method: 'GET',
  });
}

// ==================== 兼容旧接口（可选） ====================

// Mock image keywords extraction (暂时保留，后续可以添加真实实现)
export async function extractImageKeywords(images: string[]): Promise<ImageKeywordsResponse> {
  // TODO: 实现真实的图片关键词提取
  const mockKeywords = [
    '护肤品',
    '精华液',
    '玻璃瓶',
    '白色包装',
    '高端',
  ];

  const mockProductStruct: ProductStruct = {
    brand_text: 'PRODUCT',
    label_text: ['Premium Quality'],
    shape: '圆柱形瓶',
    main_colors: ['透明', '白色'],
    material: '玻璃'
  };

  return {
    keywords: mockKeywords,
    product_struct: mockProductStruct
  };
}

// Mock Doubao optimization (暂时保留)
export async function optimizeWithDoubao(text: string): Promise<DoubaoOptimizeResponse> {
  return {
    optimized: text
  };
}
