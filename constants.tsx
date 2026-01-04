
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
  { id: 'work', name: 'Work', gradient: '#e3e2e0' },
  { id: 'personal', name: 'Personal', gradient: '#d3e5ef' },
  { id: 'ideas', name: 'Ideas', gradient: '#e7e9d7' },
  { id: 'urgent', name: 'Urgent', gradient: '#fadec9' },
  { id: 'reading', name: 'Reading', gradient: '#f5e0e9' },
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
  const colors = [
    '#e3e2e0',
    '#d3e5ef',
    '#e7e9d7',
    '#fadec9',
    '#f5e0e9',
    '#d4eee2',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};
