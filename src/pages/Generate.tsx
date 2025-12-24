import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Edit3, Video, Loader2, Copy, Check, FileText, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { VideoType, UploadedImage } from '@/types';
import { getVideoTypeLabel } from '@/lib/promptFactory';
import { generateThemes, generateScript, generateVideo, waitForVideo, fileToBase64 } from '@/lib/api';  // 导入 API 函数

interface GenerateState {
  productName: string;
  sellingPoints: string[];
  videoType: VideoType;
  images: UploadedImage[];
}

interface ScriptTheme {
  id: string;
  title: string;
  description: string;
}

// Mock function to generate 10 script themes
function generateMockScriptThemes(productName: string, sellingPoints: string[]): ScriptTheme[] {
  const themes: ScriptTheme[] = [
    {
      id: '1',
      title: '晨间护肤仪式',
      description: `清晨阳光洒入卧室，主人公在梳妆台前使用${productName}，开启美好一天`
    },
    {
      id: '2',
      title: '闺蜜下午茶分享',
      description: `两位闺蜜在咖啡厅���聚，自然分享${productName}的使用心得`
    },
    {
      id: '3',
      title: '加班后的自我犒赏',
      description: `忙碌工作后回到家，用${productName}放松身心，享受独处时光`
    },
    {
      id: '4',
      title: '约会前的精心准备',
      description: `约会前的期待时刻，${productName}帮助打造完美状态`
    },
    {
      id: '5',
      title: '旅行途中的便捷护理',
      description: `酒店房间内，展示${productName}在旅途中的便携使用场景`
    },
    {
      id: '6',
      title: '健身后的焕活时刻',
      description: `运动后使用${productName}，展现健康活力的生活方式`
    },
    {
      id: '7',
      title: '母女温馨传承',
      description: `母亲将${productName}作为护肤秘诀分享给女儿，温情满满`
    },
    {
      id: '8',
      title: '周末宅家SPA',
      description: `周末在家享受SPA时光，${productName}是必不可少的单品`
    },
    {
      id: '9',
      title: '职场精英的早晨',
      description: `都市白领快节奏的早晨，高效使用${productName}展现专业形象`
    },
    {
      id: '10',
      title: '睡前放松仪式',
      description: `柔和灯光下的睡前护理，${productName}助力安心入眠`
    },
  ];

  return themes;
}

// 解析 DeepSeek API 返回的主题文本
function parseThemesFromAPI(themesText: string): ScriptTheme[] {
  const themes: ScriptTheme[] = [];

  // 按主题分割（匹配 "主题 X：" 或 "主题X："）
  const themeBlocks = themesText.split(/主题\s*(\d+)[：:]/);

  for (let i = 1; i < themeBlocks.length; i += 2) {
    const id = themeBlocks[i];
    const content = themeBlocks[i + 1];

    if (!content) continue;

    // 提取标题（【标题】格式）
    const titleMatch = content.match(/【([^】]+)】/);
    const title = titleMatch ? titleMatch[1] : `主题 ${id}`;

    // 提取场景环境描述
    const envMatch = content.match(/场景环境[：:]\s*([^\n]+)/);
    const emotionMatch = content.match(/情感基调[：:]\s*([^\n]+)/);
    const relationMatch = content.match(/卖点关联[：:]\s*([^\n]+)/);

    // 组合描述
    let description = '';
    if (envMatch) description += envMatch[1];
    if (emotionMatch) description += `。${emotionMatch[1]}`;
    if (relationMatch) description += `。${relationMatch[1]}`;

    // 如果没有匹配到结构化内容，使用整个内容块
    if (!description) {
      description = content.trim().split('\n')[0] || title;
    }

    themes.push({
      id,
      title,
      description: description.trim()
    });
  }

  // 如果解析失败，返回空数组（会触发降级到 mock）
  return themes.length >= 5 ? themes : [];
}

// Mock function to generate Sora prompt based on selected theme
function generateSoraPromptFromTheme(
  theme: ScriptTheme,
  productName: string,
  sellingPoints: string[],
  videoType: VideoType
): string {
  const typeLabel = getVideoTypeLabel(videoType);
  const sellingPointsText = sellingPoints.filter(p => p.trim()).join(', ');

  return `SORA VIDEO PROMPT

VIDEO TYPE: ${typeLabel}
SCRIPT THEME: ${theme.title}

SCENE DESCRIPTION:
${theme.description}

Cinematic lifestyle video capturing an authentic moment. Natural lighting creates a warm, inviting atmosphere. The protagonist interacts with ${productName} in a genuine, relatable way. Camera follows with smooth, intimate movements.

PRODUCT DETAILS:
- Product: ${productName}
- Key Features: ${sellingPointsText}

VISUAL REQUIREMENTS:
- Maintain consistent product appearance across all frames
- Use slow, steady camera movements (no rapid motion)
- Professional lighting with soft highlights
- Premium brand aesthetic
- 9:16 vertical format for social media
- 10-15 seconds duration

CAMERA SETTINGS:
- Smooth tracking and dolly shots
- 24fps cinematic motion
- Shallow depth of field on product
- Natural handheld feel for authenticity

STYLE:
- Warm, lifestyle aesthetic
- Clean, modern composition
- Soft natural lighting
- Authentic, relatable moments`;
}

export default function Generate() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Step state: 'themes' -> 'prompt' -> 'video'
  const [currentStep, setCurrentStep] = useState<'themes' | 'prompt' | 'video'>('themes');
  
  // Themes state
  const [scriptThemes, setScriptThemes] = useState<ScriptTheme[]>([]);
  const [themesContent, setThemesContent] = useState<string>('');  // 保存原始 API 返回的主题文本
  const [selectedTheme, setSelectedTheme] = useState<ScriptTheme | null>(null);
  const [isLoadingThemes, setIsLoadingThemes] = useState(true);
  
  // Prompt state
  const [prompt, setPrompt] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  
  // Video state
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const state = location.state as GenerateState | null;

  // Load script themes on mount
  useEffect(() => {
    if (!state) {
      navigate('/');
      return;
    }

    // 根据视频类型选择生成方式
    if (state.videoType === 'life_scene') {
      // 生活场景型：调用真实 API
      loadThemesFromAPI();
    } else {
      // 其他类型：使用 Mock 数据
      loadThemesFromMock();
    }
  }, [state, navigate]);

  // 从 API 加载主题（��用于 life_scene）
  const loadThemesFromAPI = async () => {
    if (!state) return;

    setIsLoadingThemes(true);
    try {
      const response = await generateThemes(
        state.productName,
        state.sellingPoints,
        state.videoType
      );

      if (response.success && response.themes) {
        // 保存原始主题文本（用于后续脚本生成）
        setThemesContent(response.themes);

        // 解析 API 返回的主题文本
        const parsedThemes = parseThemesFromAPI(response.themes);
        setScriptThemes(parsedThemes);
      } else {
        toast.error(response.error || 'AI 主题生成失败');
        // 降级使用 Mock
        loadThemesFromMock();
      }
    } catch (error) {
      console.error('API 调用失败:', error);
      toast.error('连接后端失败，使用本地模板');
      // 降级使用 Mock
      loadThemesFromMock();
    } finally {
      setIsLoadingThemes(false);
    }
  };

  // 从 Mock 加载主题（用于非 life_scene 类型）
  const loadThemesFromMock = () => {
    setIsLoadingThemes(true);
    const timer = setTimeout(() => {
      const themes = generateMockScriptThemes(state.productName, state.sellingPoints);
      setScriptThemes(themes);
      setIsLoadingThemes(false);
    }, 500); // 缩短模拟延迟

    return () => clearTimeout(timer);
  };

  // Handle theme selection
  const handleThemeSelect = (theme: ScriptTheme) => {
    setSelectedTheme(theme);
  };

  // Confirm theme and generate prompt
  const handleConfirmTheme = async () => {
    if (!selectedTheme || !state) return;

    setCurrentStep('prompt');
    setIsGeneratingPrompt(true);

    // 根据视频类型选择生成方式
    if (state.videoType === 'life_scene') {
      // 生活场景型：调用真实 API
      try {
        const response = await generateScript({
          productName: state.productName,
          sellingPoints: state.sellingPoints,
          themesContent: themesContent,
          selectedTheme: selectedTheme.id,
          videoType: state.videoType
        });

        if (response.success && response.soraPrompt) {
          setPrompt(response.soraPrompt);
          toast.success('✅ Sora Prompt 生成成功');
        } else {
          toast.error(response.error || '脚本生成失败');
          // 降级使用 Mock
          generatePromptFromMock();
        }
      } catch (error) {
        console.error('API 调用失败:', error);
        toast.error('连接后端失败，使用本地模板');
        // 降级使用 Mock
        generatePromptFromMock();
      } finally {
        setIsGeneratingPrompt(false);
      }
    } else {
      // 其他类型：使用 Mock
      generatePromptFromMock();
    }
  };

  // 使用 Mock 生成 Prompt
  const generatePromptFromMock = () => {
    setTimeout(() => {
      const generatedPrompt = generateSoraPromptFromTheme(
        selectedTheme!,
        state!.productName,
        state!.sellingPoints,
        state!.videoType
      );
      setPrompt(generatedPrompt);
      setIsGeneratingPrompt(false);
    }, 1000);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast.success('Prompt 已复制到剪贴板');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateVideo = async () => {
    if (!state) return;

    setIsVideoGenerating(true);
    setCurrentStep('video');
    setVideoId(null);  // 重置 video ID
    setVideoUrl(null);  // 重置 video URL
    toast.info('开始生成视频，这可能需要几分钟...');

    try {
      // 转换第一张图片为 Base64（如果有）
      let productImage: string | undefined;
      if (state.images && state.images.length > 0) {
        productImage = await fileToBase64(state.images[0].file);
      }

      // 提交视频生成任务
      const result = await generateVideo({
        soraPrompt: prompt,
        productName: state.productName,
        productImage,
      });

      if (!result.success || !result.videoId) {
        toast.error(result.error || '视频任务创建失败');
        setIsVideoGenerating(false);
        return;
      }

      const taskVideoId = result.videoId;
      setVideoId(taskVideoId);  // 立即显示 video ID
      toast.success(`视频任务已提交 (ID: ${taskVideoId})`);

      // 轮询查询视频状态
      const videoUrl = await waitForVideo(
        taskVideoId,
        (status) => {
          console.log('视频生成状态:', status);
        }
      );

      if (videoUrl) {
        setVideoUrl(videoUrl);
        toast.success('视频生成完成！');
      } else {
        toast.error('视频生成失败或超时');
      }
    } catch (error: any) {
      toast.error(error.message || '视频生成失败');
      console.error('视频生成错误:', error);
    } finally {
      setIsVideoGenerating(false);
    }
  };

  const handleBackToThemes = () => {
    setCurrentStep('themes');
    setPrompt('');
    setSelectedTheme(null);
  };

  if (!state) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => currentStep === 'themes' ? navigate('/') : handleBackToThemes()}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              {currentStep === 'themes' ? '返回' : '重新选择'}
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{getVideoTypeLabel(state.videoType)}</Badge>
              <span className="text-sm text-muted-foreground">{state.productName}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Step indicator */}
          <div className="flex items-center justify-center gap-4 md:gap-8 mb-8">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'themes' ? 'bg-primary text-primary-foreground' : 'bg-primary/20 text-primary'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium hidden md:inline ${
                currentStep === 'themes' ? 'text-foreground' : 'text-muted-foreground'
              }`}>选择脚本</span>
            </div>
            <div className="w-8 md:w-12 h-px bg-border" />
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'prompt' ? 'bg-primary text-primary-foreground' : 
                currentStep === 'video' ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'
              }`}>
                2
              </div>
              <span className={`text-sm font-medium hidden md:inline ${
                currentStep === 'prompt' ? 'text-foreground' : 'text-muted-foreground'
              }`}>编辑 Prompt</span>
            </div>
            <div className="w-8 md:w-12 h-px bg-border" />
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'video' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
              }`}>
                3
              </div>
              <span className={`text-sm font-medium hidden md:inline ${
                currentStep === 'video' ? 'text-foreground' : 'text-muted-foreground'
              }`}>生成视频</span>
            </div>
          </div>

          {/* Step 1: Script Theme Selection */}
          {currentStep === 'themes' && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold text-foreground mb-2">选择脚本主题</h2>
                <p className="text-sm text-muted-foreground">
                  AI根据您的商品信息生成了10个脚本主题，请选择最适合的一个
                </p>
              </div>

              {isLoadingThemes ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-muted-foreground">正在生成脚本主题...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {scriptThemes.map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => handleThemeSelect(theme)}
                        className={`p-4 rounded-xl border text-left transition-all hover:shadow-md ${
                          selectedTheme?.id === theme.id
                            ? 'border-primary bg-primary/5 shadow-md'
                            : 'border-border bg-card hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-medium ${
                            selectedTheme?.id === theme.id
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-muted-foreground'
                          }`}>
                            {theme.id}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className={`font-medium mb-1 ${
                              selectedTheme?.id === theme.id ? 'text-primary' : 'text-foreground'
                            }`}>
                              {theme.title}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {theme.description}
                            </p>
                          </div>
                          {selectedTheme?.id === theme.id && (
                            <Check className="w-5 h-5 text-primary shrink-0" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-center pt-4">
                    <Button
                      size="lg"
                      className="gap-2 px-8"
                      onClick={handleConfirmTheme}
                      disabled={!selectedTheme}
                    >
                      <FileText className="w-4 h-4" />
                      确认选择，生成 Prompt
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 2: Prompt Editor */}
          {currentStep === 'prompt' && (
            <div className="space-y-6">
              {/* Selected Theme Info */}
              {selectedTheme && (
                <div className="glass-card p-4 bg-primary/5 border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">已选脚本</span>
                  </div>
                  <p className="text-foreground font-medium">{selectedTheme.title}</p>
                </div>
              )}

              {/* Prompt Section */}
              <div className="glass-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">Sora Prompt</h2>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleCopy}
                    className="gap-2"
                    disabled={isGeneratingPrompt}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? '已复制' : '复制'}
                  </Button>
                </div>

                {isGeneratingPrompt ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-muted-foreground">正在生成 Prompt...</p>
                  </div>
                ) : (
                  <>
                    <Textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="min-h-[300px] font-mono text-sm bg-secondary/30 border-border"
                      placeholder="Prompt 内容..."
                    />
                    <p className="text-xs text-muted-foreground">
                      你可以编辑上方的 Prompt 来调整视频生成效果，完成后点击下方按钮生成视频
                    </p>
                  </>
                )}
              </div>

              {/* Uploaded Images Preview */}
              <div className="glass-card p-4">
                <p className="text-sm text-muted-foreground mb-3">参考图片</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {state.images.map((img) => (
                    <img
                      key={img.id}
                      src={img.preview}
                      alt="参考图"
                      className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border"
                    />
                  ))}
                </div>
              </div>

              {/* Generate Video Button */}
              {!isGeneratingPrompt && (
                <div className="flex justify-center">
                  <Button
                    size="lg"
                    className="gap-2 px-8"
                    onClick={handleGenerateVideo}
                    disabled={isVideoGenerating || !prompt.trim()}
                  >
                    <Video className="w-4 h-4" />
                    生成视频
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Video Result */}
          {currentStep === 'video' && (
            <div className="space-y-6">
              {isVideoGenerating ? (
                <div className="glass-card p-12 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-12 h-12 text-primary animate-spin" />
                  <div className="text-center space-y-3">
                    <p className="text-lg font-medium text-foreground">视频生成中</p>
                    <p className="text-sm text-muted-foreground">这可能需要几分钟，请耐心等待...</p>

                    {/* 显示 Video ID */}
                    {videoId && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-2">任务 ID:</p>
                        <div className="flex items-center justify-center gap-2">
                          <code className="bg-secondary/50 px-3 py-1.5 rounded text-xs font-mono text-foreground border border-border">
                            {videoId}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              await navigator.clipboard.writeText(videoId);
                              toast.success('任务 ID 已复制');
                            }}
                            className="h-7 w-7 p-0"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : videoUrl ? (
                <div className="glass-card p-6 space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">✅ 视频生成成功</h2>
                  </div>

                  {/* 显示 Video ID */}
                  {videoId && (
                    <div className="bg-secondary/20 rounded-lg p-3 border border-border/50">
                      <p className="text-xs text-muted-foreground mb-1">任务 ID:</p>
                      <code className="text-xs font-mono text-muted-foreground">{videoId}</code>
                    </div>
                  )}

                  {/* 视频链接显示 */}
                  <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                    <p className="text-xs text-muted-foreground mb-2">视频下载链接：</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={videoUrl}
                        readOnly
                        className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm font-mono text-foreground"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          await navigator.clipboard.writeText(videoUrl);
                          toast.success('链接已复制');
                        }}
                        className="gap-2 shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                        复制
                      </Button>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex justify-center gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={() => window.open(videoUrl, '_blank')}
                    >
                      <Download className="w-4 h-4" />
                      下载视频
                    </Button>
                    <Button
                      variant="default"
                      className="gap-2"
                      onClick={() => {
                        setVideoId(null);
                        setVideoUrl(null);
                        setCurrentStep('prompt');
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                      重新生成
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="glass-card p-8 text-center">
                  <p className="text-muted-foreground">视频生成失败，请重试</p>
                  {videoId && (
                    <p className="text-xs text-muted-foreground mt-2">任务 ID: {videoId}</p>
                  )}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setCurrentStep('prompt')}
                  >
                    返回编辑
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
