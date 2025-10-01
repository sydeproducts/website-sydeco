"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

interface CTAButtonProps {
  text: string;
  url: string;
  type: 'external' | 'internal' | 'anchor';
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showIcon?: boolean;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export default function DynamicCTAButton({
  text,
  url,
  type,
  variant = 'primary',
  size = 'lg',
  className = '',
  showIcon = true,
  icon,
  onClick
}: CTAButtonProps) {
  const getButtonStyles = () => {
    const baseStyles = "font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 group";
    
    switch (variant) {
      case 'primary':
        return `${baseStyles} bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 rounded-full text-lg`;
      case 'secondary':
        return `${baseStyles} bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:bg-white/80 dark:hover:bg-gray-800/80 text-gray-900 dark:text-white px-6 py-4 rounded-xl text-base`;
      case 'outline':
        return `${baseStyles} border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-6 py-4 rounded-xl text-base`;
      default:
        return baseStyles;
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-4 py-2 text-sm';
      case 'md':
        return 'px-6 py-3 text-base';
      case 'lg':
        return 'px-8 py-6 text-lg';
      default:
        return 'px-8 py-6 text-lg';
    }
  };

  const getIcon = () => {
    if (icon) return icon;
    
    if (type === 'external') {
      return <ExternalLink className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />;
    }
    
    return <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />;
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const getButtonSize = () => {
    switch (size) {
      case 'sm':
        return 'sm';
      case 'md':
        return 'default';
      case 'lg':
        return 'lg';
      default:
        return 'lg';
    }
  };

  const renderButton = () => (
    <Button
      size={getButtonSize()}
      className={`${getButtonStyles()} ${getSizeStyles()} ${className}`}
      onClick={handleClick}
    >
      <span className="flex items-center justify-center space-x-2">
        <span>{text}</span>
        {showIcon && getIcon()}
      </span>
    </Button>
  );

  // Handle different link types
  if (type === 'external') {
    return (
      <Link href={url} target="_blank" rel="noopener noreferrer">
        {renderButton()}
      </Link>
    );
  }

  if (type === 'anchor') {
    return (
      <a href={url} onClick={handleClick}>
        {renderButton()}
      </a>
    );
  }

  // Internal link
  return (
    <Link href={url} onClick={handleClick}>
      {renderButton()}
    </Link>
  );
}

// Wrapper component with motion animations
export function AnimatedCTAButton(props: CTAButtonProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <DynamicCTAButton {...props} />
    </motion.div>
  );
}
