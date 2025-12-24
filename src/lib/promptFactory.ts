import type { ProductStruct, VideoType, VideoTypeOption } from '@/types';

export const VIDEO_TYPE_OPTIONS: VideoTypeOption[] = [
  {
    id: 'life_scene',
    label: 'Life Scene',
    labelZh: '生活场景型',
    description: '真实生活场景中展示产品使用',
    icon: '🏠'
  },
  {
    id: 'feature_explain',
    label: 'Feature Explain',
    labelZh: '卖点讲解型',
    description: '详细讲解产品核心卖点',
    icon: '💡'
  },
  {
    id: 'unboxing',
    label: 'Unboxing',
    labelZh: '开箱直拍型',
    description: '真实开箱体验展示',
    icon: '📦'
  },
  {
    id: 'buyer_seller_show',
    label: 'Buyer Seller Show',
    labelZh: '买家卖家秀型',
    description: '买家卖家真实使用展示',
    icon: '🛍️'
  },
  {
    id: 'comparison_review',
    label: 'Comparison Review',
    labelZh: '测评对比型',
    description: '产品测评与竞品对比',
    icon: '⚖️'
  },
  {
    id: 'story_drama',
    label: 'Story Drama',
    labelZh: '剧情演绎型',
    description: '剧情化演绎产品故事',
    icon: '🎬'
  }
];

export function getVideoTypeLabel(type: VideoType): string {
  const option = VIDEO_TYPE_OPTIONS.find(o => o.id === type);
  return option?.labelZh || type;
}

export function generateChineseScript(
  keywords: string[],
  productStruct: ProductStruct,
  videoType: VideoType
): string {
  const typeLabel = getVideoTypeLabel(videoType);
  
  const sceneDescriptions: Record<VideoType, string> = {
    life_scene: `在温馨的家居环境中，展示${productStruct.brand_text}产品融入日常生活的自然场景。柔和的自然光洒落，营造真实舒适的氛围。`,
    feature_explain: `${productStruct.brand_text}产品在简洁的背景下，配合图文动效，逐一展示核心卖点和功能特性。`,
    unboxing: `双手轻轻拆开${productStruct.brand_text}产品包装，镜头跟随拆箱过程，展示产品全貌和配件细节。`,
    buyer_seller_show: `真实用户手持${productStruct.brand_text}产品，展示使用效果和真实体验，增强可信度。`,
    comparison_review: `将${productStruct.brand_text}产品与同类竞品进行对比测试，通过数据和实测展示产品优势。`,
    story_drama: `通过微剧情的方式，讲述${productStruct.brand_text}产品解决用户痛点的故事，引发情感共鸣。`
  };

  const shotSuggestions: Record<VideoType, string> = {
    life_scene: '建议使用自然光，手持跟拍，营造真实生活感。',
    feature_explain: '建议使用固定机位，配合图文动效和特写镜头。',
    unboxing: '建议使用俯拍视角，稳定器拍摄，突出开箱仪式感。',
    buyer_seller_show: '建议使用中景镜头，自然表演，增强真实感。',
    comparison_review: '建议使用分屏对比，数据可视化，专业测试画面。',
    story_drama: '建议使用电影级运镜，剧情化剪辑，配合BGM。'
  };

  return `场景描述：${sceneDescriptions[videoType]}

商品细节：
- 品牌名称：${productStruct.brand_text}
- 产品标签：${productStruct.label_text.join('、')}
- 外观形态：${productStruct.shape}
- 主色调：${productStruct.main_colors.join('、')}
- 材质质感：${productStruct.material}
- 关键词：${keywords.slice(0, 5).join('、')}

镜头建议：${shotSuggestions[videoType]}

视频类型：${typeLabel}`;
}

export function generateSoraPrompt(
  chineseScript: string,
  productStruct: ProductStruct,
  useReferenceImage: boolean = true
): string {
  const referenceNote = useReferenceImage 
    ? '\n[Reference images attached for product consistency]' 
    : '';

  return `SORA_PROMPT:

A cinematic product advertisement video featuring ${productStruct.brand_text} skincare product.

SCENE:
${extractSceneFromChinese(chineseScript)}

PRODUCT SPECIFICATIONS (MUST BE PRESERVED):
- Exact shape: ${productStruct.shape}
- Colors: ${productStruct.main_colors.join(', ')}
- Label text: "${productStruct.label_text.join(' | ')}"
- Material: ${productStruct.material}

VISUAL CONSTRAINTS:
- Product geometry MUST remain consistent across all frames
- Brand typography and packaging design MUST NOT change
- Use slow, steady camera movements only
- Avoid rapid motion blur or extreme angles
- Maintain clean, professional lighting throughout
- Text on packaging must stay readable and unchanged
- No morphing or distortion of the product shape

CAMERA:
- Smooth tracking shots
- 24fps cinematic motion
- Shallow depth of field on product
- Professional studio lighting setup

STYLE:
- High-end luxury brand aesthetic
- Clean, minimalist composition
- Soft natural lighting with subtle highlights
- Premium product photography quality
${referenceNote}`;
}

function extractSceneFromChinese(script: string): string {
  const sceneMatch = script.match(/场景描述：([^\n]+)/);
  if (sceneMatch) {
    // Simple translation approximation for demo
    return `Elegant product showcase with sophisticated lighting and premium atmosphere. The ${sceneMatch[1].slice(0, 50)}...`;
  }
  return 'Premium product showcase in a clean, modern setting with professional lighting.';
}
