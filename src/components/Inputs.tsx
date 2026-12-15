import React from 'react';
import { DollarSign, Minus, Plus, LucideIcon } from 'lucide-react';
import { formatCOP } from '../utils/formatters';

interface StepperInputProps {
  label: string;
  subtitle?: string;
  value: number | '';
  onChange: (value: number | '') => void;
  min?: number;
  max?: number;
  compact?: boolean;
  quickStep?: number;
}

export function StepperInput({
  label,
  subtitle,
  value,
  onChange,
  min = 0,
  max = 9999,
  compact = false,
  quickStep,
}: StepperInputProps) {
  const handleStep = (delta: number) => {
    const next = Math.max(min, Math.min(max, (Number(value) || 0) + delta));
    onChange(next);
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 ${
        compact ? 'py-2.5' : 'py-3.5'
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-zinc-100 text-sm leading-snug truncate">
          {label}
        </p>
        {subtitle && (
          <p className="text-xs text-zinc-400 mt-0.5 leading-snug truncate">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {quickStep && (
          <button
            type="button"
            onClick={() => handleStep(-quickStep)}
            aria-label={`Restar ${quickStep} a ${label}`}
            className="hidden sm:flex min-h-[44px] px-2.5 rounded-lg bg-[#0B0B0D] hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 text-xs font-mono tabular-nums font-semibold items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            -{quickStep}
          </button>
        )}
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label={`Disminuir ${label}`}
          className="min-w-[44px] min-h-[44px] rounded-lg bg-[#0B0B0D] hover:bg-zinc-800 active:bg-zinc-700 text-zinc-200 border border-zinc-700/80 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15]"
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          aria-label={label}
          value={value === '' ? '' : value}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              onChange('');
            } else {
              const parsed = parseInt(val, 10);
              onChange(Math.max(min, Math.min(max, isNaN(parsed) ? 0 : parsed)));
            }
          }}
          onBlur={() => {
            if (value === '') onChange(0);
          }}
          className="w-16 min-h-[44px] text-center font-mono tabular-nums font-bold text-[#FACC15] text-base bg-[#0B0B0D] border border-zinc-700/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-[#FACC15]"
        />
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label={`Aumentar ${label}`}
          className="min-w-[44px] min-h-[44px] rounded-lg bg-[#FACC15] hover:bg-yellow-300 active:bg-yellow-500 text-[#0B0B0D] font-bold flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
        </button>
        {quickStep && (
          <button
            type="button"
            onClick={() => handleStep(quickStep)}
            aria-label={`Sumar ${quickStep} a ${label}`}
            className="hidden sm:flex min-h-[44px] px-2.5 rounded-lg bg-[#0B0B0D] hover:bg-zinc-800 text-[#FACC15] border border-zinc-800 text-xs font-mono tabular-nums font-semibold items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            +{quickStep}
          </button>
        )}
      </div>
    </div>
  );
}

interface CurrencyInputProps {
  label: string;
  helper?: string;
  value: number;
  onChange: (value: number) => void;
  icon?: LucideIcon;
  accentColor?: 'yellow' | 'emerald' | 'red';
  presets?: number[];
}

export function CurrencyInput({
  label,
  helper,
  value,
  onChange,
  icon: Icon,
  accentColor = 'yellow',
  presets,
}: CurrencyInputProps) {
  const ringMap = {
    yellow: 'focus:ring-[#FACC15] focus:border-[#FACC15]',
    emerald: 'focus:ring-[#10B981] focus:border-[#10B981]',
    red: 'focus:ring-[#EF4444] focus:border-[#EF4444]',
  };

  const iconColorMap = {
    yellow: 'text-[#FACC15]',
    emerald: 'text-[#10B981]',
    red: 'text-[#EF4444]',
  };

  return (
    <div className="space-y-2">
      <div>
        <label className="block text-sm font-semibold text-zinc-100 leading-snug">
          {label}
        </label>
        {helper && (
          <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
            {helper}
          </p>
        )}
      </div>

      <div className="relative">
        <div
          className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${iconColorMap[accentColor]}`}
        >
          {Icon ? <Icon className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
        </div>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          step="500"
          placeholder="0"
          value={value === 0 ? '' : value}
          onChange={(e) => {
            const num = parseInt(e.target.value, 10);
            onChange(isNaN(num) ? 0 : Math.max(0, num));
          }}
          className={`w-full min-h-[46px] pl-10 pr-28 py-2.5 bg-[#0B0B0D] border border-zinc-700/90 rounded-xl font-mono tabular-nums font-bold text-white text-base placeholder-zinc-600 focus:outline-none focus:ring-2 ${ringMap[accentColor]}`}
        />
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
          <span className="text-xs font-mono tabular-nums font-semibold text-[#FACC15]">
            {formatCOP(value)}
          </span>
        </div>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {presets.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => onChange(amount)}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors whitespace-nowrap shrink-0 ${
                value === amount
                  ? 'bg-[#FACC15]/15 border-[#FACC15]/60 text-[#FACC15]'
                  : 'bg-[#0B0B0D] border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {formatCOP(amount)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
