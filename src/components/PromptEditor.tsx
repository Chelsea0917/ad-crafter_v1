import { FileText, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface PromptEditorProps {
  chineseScript: string;
  soraPrompt: string;
  onChineseScriptChange: (value: string) => void;
  onSoraPromptChange: (value: string) => void;
  useReferenceImage: boolean;
  onUseReferenceImageChange: (value: boolean) => void;
  onOptimizeWithDoubao: () => void;
  isOptimizing: boolean;
}

export function PromptEditor({
  chineseScript,
  soraPrompt,
  onChineseScriptChange,
  onSoraPromptChange,
  useReferenceImage,
  onUseReferenceImageChange,
  onOptimizeWithDoubao,
  isOptimizing
}: PromptEditorProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Reference Image Toggle */}
      <div className="glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Switch
            id="reference-toggle"
            checked={useReferenceImage}
            onCheckedChange={onUseReferenceImageChange}
          />
          <Label htmlFor="reference-toggle" className="text-sm font-medium cursor-pointer">
            使用产品参考图提高稳定性
          </Label>
        </div>
        <span className="text-xs text-muted-foreground">
          推荐开启以减少产品变形
        </span>
      </div>

      {/* Chinese Script */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">中文广告脚本</h3>
              <p className="text-xs text-muted-foreground">基于 keyword_prompt_generator.txt 生成</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onOptimizeWithDoubao}
            disabled={isOptimizing}
            className="gap-2"
          >
            <Wand2 className="w-4 h-4" />
            {isOptimizing ? '优化中...' : '豆包优化'}
          </Button>
        </div>
        <textarea
          value={chineseScript}
          onChange={(e) => onChineseScriptChange(e.target.value)}
          className="prompt-editor w-full min-h-[200px] resize-y focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="中文广告脚本将在此显示..."
        />
      </div>

      {/* Sora Prompt */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Sora 英文提示词</h3>
            <p className="text-xs text-muted-foreground">基于 sora_prompt_generator.txt 生成</p>
          </div>
        </div>
        <textarea
          value={soraPrompt}
          onChange={(e) => onSoraPromptChange(e.target.value)}
          className="prompt-editor w-full min-h-[300px] resize-y focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="Sora prompt will appear here..."
        />
      </div>
    </div>
  );
}
