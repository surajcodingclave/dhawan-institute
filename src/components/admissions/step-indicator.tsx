'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between w-full">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        const isUpcoming = index > currentStep;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              {/* Circle */}
              <div className="relative">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all md:h-10 md:w-10 md:text-sm',
                    isCompleted &&
                      'border-green-500 bg-green-500 text-white',
                    isCurrent &&
                      'border-blue-600 bg-blue-600 text-white',
                    isUpcoming &&
                      'border-slate-300 bg-slate-100 text-slate-400'
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 md:h-5 md:w-5" />
                  ) : (
                    index + 1
                  )}
                </div>
                {/* Pulsing ring for current step */}
                {isCurrent && (
                  <span className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-40" />
                )}
              </div>

              {/* Label — hidden on mobile, shown on md+ */}
              <span
                className={cn(
                  'hidden text-[11px] font-medium text-center whitespace-nowrap md:block',
                  isCompleted && 'text-green-700',
                  isCurrent && 'text-blue-700 font-semibold',
                  isUpcoming && 'text-slate-400'
                )}
              >
                {step}
              </span>
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 flex-1 mx-1.5 mt-[-18px] md:mx-2 md:mt-[-22px] transition-colors',
                  index < currentStep
                    ? 'bg-green-500'
                    : index === currentStep
                      ? 'bg-gradient-to-r from-blue-500 to-slate-300'
                      : 'bg-slate-200'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
