import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
  id: number;
  label: string;
  labelZh: string;
}

const STEPS: Step[] = [
  { id: 1, label: 'Upload', labelZh: '上传图片' },
  { id: 2, label: 'Keywords', labelZh: '关键词识别' },
  { id: 3, label: 'Prompts', labelZh: '脚本生成' },
  { id: 4, label: 'Video', labelZh: '视频生成' },
];

interface StepIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function StepIndicator({ currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 md:gap-4">
      {STEPS.map((step, index) => {
        const isCompleted = step.id < currentStep;
        const isActive = step.id === currentStep;
        const isPending = step.id > currentStep;

        return (
          <div key={step.id} className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => isCompleted && onStepClick?.(step.id)}
              disabled={isPending}
              className={cn(
                "flex flex-col items-center gap-2 transition-all duration-300",
                isCompleted && "cursor-pointer hover:scale-105",
                isPending && "cursor-not-allowed opacity-50"
              )}
            >
              <div
                className={cn(
                  "step-indicator",
                  isActive && "step-indicator-active",
                  isCompleted && "step-indicator-completed",
                  isPending && "step-indicator-pending"
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  step.id
                )}
              </div>
              <span
                className={cn(
                  "text-xs md:text-sm font-medium hidden sm:block",
                  isActive && "text-primary",
                  isCompleted && "text-primary/70",
                  isPending && "text-muted-foreground"
                )}
              >
                {step.labelZh}
              </span>
            </button>

            {index < STEPS.length - 1 && (
              <div
                className={cn(
                  "w-8 md:w-16 h-0.5 rounded-full transition-all duration-300",
                  step.id < currentStep ? "bg-primary/50" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
