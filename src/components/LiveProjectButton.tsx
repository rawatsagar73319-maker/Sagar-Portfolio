import type { ButtonHTMLAttributes } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface LiveProjectButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function LiveProjectButton({
  label = 'View Project',
  className = '',
  type = 'button',
  ...props
}: LiveProjectButtonProps) {
  return (
    <button
      type={type}
      className={`group inline-flex items-center gap-2 rounded-full border border-[#88A882]/60 text-[#E8EFE9] font-medium uppercase tracking-widest px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 hover:bg-[#1C2E1E] hover:border-[#88A882] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88A882] ${className}`}
      {...props}
    >
      <span>{label}</span>
      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );
}
