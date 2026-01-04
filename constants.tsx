
import React from 'react';
import { 
  Inbox, 
  Calendar, 
  CheckCircle2, 
  Star, 
  Hash, 
  Sparkles,
  Search,
  Plus,
  MoreVertical,
  Trash2,
  ChevronRight,
  ChevronDown,
  BrainCircuit,
  Clock,
  Tag
} from 'lucide-react';
import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)' },
  { id: 'personal', name: 'Personal', gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
  { id: 'ideas', name: 'Ideas', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
  { id: 'urgent', name: 'Urgent', gradient: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' },
  { id: 'health', name: 'Health', gradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' },
];

export const ICONS = {
  Inbox,
  Calendar,
  CheckCircle2,
  Star,
  Hash,
  Sparkles,
  Search,
  Plus,
  MoreVertical,
  Trash2,
  ChevronRight,
  ChevronDown,
  BrainCircuit,
  Clock,
  Tag
};

export const getRandomGradient = () => {
  const gradients = [
    'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
    'linear-gradient(135deg, #3b82f6 0%, #2dd4bf 100%)',
    'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
  ];
  return gradients[Math.floor(Math.random() * gradients.length)];
};
