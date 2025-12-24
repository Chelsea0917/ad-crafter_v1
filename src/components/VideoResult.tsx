import { Play, AlertTriangle, RefreshCw, Download, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SoraGenerateResponse } from '@/types';

interface VideoResultProps {
  result: SoraGenerateResponse;
  onRegenerate: () => void;
  onRegenerateWithConstraints: () => void;
  isRegenerating: boolean;
}

export function VideoResult({
  result,
  onRegenerate,
  onRegenerateWithConstraints,
  isRegenerating
}: VideoResultProps) {
  const deformationPercentage = Math.round(result.deformation_score * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Deformation Warning */}
      {result.deformation_detected && (
        <div className="glass-card p-4 border-l-4 border-l-destructive bg-destructive/5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-foreground mb-1">
                检测到潜在产品变形
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                变形风险评分：{deformationPercentage}%。建议重新生成以获得更稳定的效果。
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={onRegenerateWithConstraints}
                disabled={isRegenerating}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
                使用更强约束重新生成
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {!result.deformation_detected && (
        <div className="glass-card p-4 border-l-4 border-l-primary bg-primary/5">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-primary" />
            <div>
              <h4 className="font-semibold text-foreground">生成成功</h4>
              <p className="text-sm text-muted-foreground">
                变形风险评分：{deformationPercentage}%（低风险）
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Placeholder */}
      <div className="glass-card-elevated overflow-hidden">
        <div className="aspect-video bg-gradient-to-br from-secondary to-background flex items-center justify-center relative group">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=450&fit=crop')] bg-cover bg-center opacity-30" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-sm flex items-center justify-center border border-primary/30 group-hover:scale-110 transition-transform duration-300 cursor-pointer">
              <Play className="w-8 h-8 text-primary ml-1" />
            </div>
            <p className="text-sm text-muted-foreground">
              模拟视频 • 点击播放
            </p>
          </div>
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">mock_video.mp4</p>
            <p className="text-xs text-muted-foreground">{result.video_url}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              下载
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
              重新生成
            </Button>
          </div>
        </div>
      </div>

      {/* Frame Preview */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">关键帧预览</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {result.frames.map((frame, index) => (
            <div
              key={index}
              className="aspect-video rounded-lg overflow-hidden border border-border/50 group cursor-pointer"
            >
              <img
                src={frame}
                alt={`Frame ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
