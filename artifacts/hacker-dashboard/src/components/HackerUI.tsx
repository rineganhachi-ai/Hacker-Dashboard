import React, { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export function GlitchText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className="glitch-wrapper">
      <span className={`glitch-text font-bold ${className}`} data-text={text}>
        {text}
      </span>
    </div>
  );
}

export function HackerCard({ children, className = "", title }: { children: React.ReactNode; className?: string; title?: string }) {
  return (
    <div className={`hacker-panel flex flex-col ${className}`}>
      {title && (
        <div className="border-b border-primary/30 pb-2 mb-4 flex items-center justify-between">
          <span className="text-primary/70 text-xs tracking-widest">// {title}</span>
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-primary/50 animate-pulse-fast"></div>
          </div>
        </div>
      )}
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  isLoading?: boolean;
}

export function HackerButton({ children, className = "", variant = 'outline', isLoading, ...props }: ButtonProps) {
  const base = "relative px-4 py-2 font-mono text-sm uppercase tracking-wider transition-all duration-200 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary/20 text-primary border border-primary hover:bg-primary/40 hover:shadow-[0_0_15px_rgba(0,255,65,0.5)]",
    outline: "bg-transparent text-primary/80 border border-primary/50 hover:border-primary hover:text-primary hover:bg-primary/10",
    danger: "bg-danger/10 text-danger border border-danger/50 hover:bg-danger/30 hover:border-danger hover:shadow-[0_0_15px_rgba(255,0,64,0.5)]",
    ghost: "bg-transparent text-primary/70 hover:text-primary hover:bg-primary/5 border border-transparent"
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={isLoading || props.disabled} {...props}>
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!isLoading && <span className="text-primary/50 group-hover:text-primary transition-colors">&gt;</span>}
        {children}
      </span>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:animate-[scanline_1s_ease-in-out]" />
    </button>
  );
}

export function HackerInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input 
      className={`w-full bg-[#020804] border border-primary/30 text-primary p-2 text-sm focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,255,65,0.2)] transition-all placeholder:text-primary/30 ${className}`}
      {...props}
    />
  );
}

export function HackerTextarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea 
      className={`w-full bg-[#020804] border border-primary/30 text-primary p-2 text-sm focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,255,65,0.2)] transition-all placeholder:text-primary/30 font-mono ${className}`}
      {...props}
    />
  );
}

export function HackerBadge({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default'|'danger'|'warning'|'accent'|'purple' }) {
  const colors = {
    default: 'text-primary border-primary bg-primary/10',
    danger: 'text-danger border-danger bg-danger/10',
    warning: 'text-warning border-warning bg-warning/10',
    accent: 'text-accent border-accent bg-accent/10',
    purple: 'text-purple-400 border-purple-400 bg-purple-400/10'
  };
  
  return (
    <span className={`text-xs px-2 py-0.5 border ${colors[variant]} uppercase`}>
      {children}
    </span>
  );
}

export function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl"
      >
        <div className="hacker-panel shadow-2xl shadow-primary/20">
          <div className="flex justify-between items-center border-b border-primary/30 pb-3 mb-4">
            <h2 className="text-xl font-bold hacker-glow">:: {title} ::</h2>
            <button onClick={onClose} className="text-primary/50 hover:text-danger hover:rotate-90 transition-all p-1">
              [X]
            </button>
          </div>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
