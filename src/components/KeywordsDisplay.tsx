import { Tag, Package, Palette, Box, Layers } from 'lucide-react';
import type { ProductStruct } from '@/types';

interface KeywordsDisplayProps {
  keywords: string[];
  productStruct: ProductStruct;
}

export function KeywordsDisplay({ keywords, productStruct }: KeywordsDisplayProps) {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Keywords Section */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Tag className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">提取关键词</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, index) => (
            <span
              key={index}
              className="keyword-tag animate-scale-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>

      {/* Product Structure Section */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <Package className="w-5 h-5 text-accent" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">商品结构信息</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Brand */}
          <div className="struct-item">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-0.5">品牌名称</div>
              <div className="font-medium text-foreground">{productStruct.brand_text}</div>
            </div>
          </div>

          {/* Shape */}
          <div className="struct-item">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-0.5">外观形态</div>
              <div className="font-medium text-foreground">{productStruct.shape}</div>
            </div>
          </div>

          {/* Colors */}
          <div className="struct-item">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-0.5">主色调</div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {productStruct.main_colors.map((color, index) => (
                  <span key={index} className="px-2 py-0.5 rounded text-xs bg-secondary text-secondary-foreground">
                    {color}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Material */}
          <div className="struct-item">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-0.5">材质质感</div>
              <div className="font-medium text-foreground">{productStruct.material}</div>
            </div>
          </div>
        </div>

        {/* Label Text */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2">产品标签</div>
          <div className="flex flex-wrap gap-2">
            {productStruct.label_text.map((label, index) => (
              <span key={index} className="px-3 py-1.5 rounded-lg bg-secondary/50 text-sm text-foreground border border-border/50">
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
