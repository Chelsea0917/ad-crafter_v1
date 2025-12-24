import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface ProductInfoFormProps {
  productName: string;
  onProductNameChange: (value: string) => void;
  sellingPoints: string[];
  onSellingPointsChange: (points: string[]) => void;
}

export function ProductInfoForm({
  productName,
  onProductNameChange,
  sellingPoints,
  onSellingPointsChange,
}: ProductInfoFormProps) {
  const [newPoint, setNewPoint] = useState('');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  // Filter out empty selling points for display
  const validPoints = sellingPoints.filter(p => p.trim());

  const addSellingPoint = () => {
    if (newPoint.trim() && sellingPoints.length < 5) {
      const updated = [...sellingPoints.filter(p => p.trim()), newPoint.trim()];
      onSellingPointsChange(updated.length > 0 ? updated : ['']);
      setNewPoint('');
      setIsPopoverOpen(false);
    }
  };

  const removeSellingPoint = (index: number) => {
    const updated = validPoints.filter((_, i) => i !== index);
    onSellingPointsChange(updated.length > 0 ? updated : ['']);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSellingPoint();
    }
  };

  return (
    <div className="glass-card p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
        {/* Product Name */}
        <div className="flex-1 min-w-0">
          <Label htmlFor="product-name" className="text-sm font-medium text-muted-foreground mb-2 block">
            商品名称
          </Label>
          <Input
            id="product-name"
            placeholder="请输入商品名称"
            value={productName}
            onChange={(e) => onProductNameChange(e.target.value)}
            className="bg-secondary/50 border-border focus:border-primary"
          />
        </div>

        {/* Selling Points */}
        <div className="flex-1 min-w-0">
          <Label className="text-sm font-medium text-muted-foreground mb-2 block">
            核心卖点
            <span className="text-xs ml-1">({validPoints.length}/5)</span>
          </Label>
          <div className="flex flex-wrap items-center gap-2 min-h-[40px] p-2 rounded-md bg-secondary/50 border border-border">
            {validPoints.map((point, index) => (
              <Badge 
                key={index} 
                variant="secondary"
                className="gap-1 pr-1 bg-primary/20 text-primary border-primary/30 hover:bg-primary/30"
              >
                {point}
                <button
                  type="button"
                  onClick={() => removeSellingPoint(index)}
                  className="ml-1 hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            
            {validPoints.length < 5 && (
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="w-7 h-7 rounded-full border border-dashed border-primary/50 flex items-center justify-center text-primary/70 hover:text-primary hover:border-primary hover:bg-primary/10 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3" align="start">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">添加卖点</Label>
                    <Input
                      placeholder="输入卖点内容"
                      value={newPoint}
                      onChange={(e) => setNewPoint(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="h-9"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setNewPoint('');
                          setIsPopoverOpen(false);
                        }}
                      >
                        取消
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={addSellingPoint}
                        disabled={!newPoint.trim()}
                      >
                        确认
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
