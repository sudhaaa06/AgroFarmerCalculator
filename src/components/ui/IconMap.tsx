import React from 'react';
import {
  Calculator,
  ClipboardList,
  HardHat,
  Landmark,
  Maximize2,
  Percent,
  Ruler,
  Sprout,
  Tractor,
  TrendingUp,
  Wallet,
} from 'lucide-react';

interface IconMapProps {
  name: string;
  className?: string;
}

export const CalculatorIcon: React.FC<IconMapProps> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'Tractor':
      return <Tractor className={className} />;
    case 'Ruler':
      return <Ruler className={className} />;
    case 'HardHat':
      return <HardHat className={className} />;
    case 'Maximize2':
      return <Maximize2 className={className} />;
    case 'Wallet':
      return <Wallet className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'ClipboardList':
      return <ClipboardList className={className} />;
    case 'Percent':
      return <Percent className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    default:
      return <Calculator className={className} />;
  }
};
