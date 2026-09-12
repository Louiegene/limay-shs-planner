'use client';

import React from 'react';
import LessonPreview from '@/components/preview/LessonPreview';
import { TemplateErrorBoundary } from '@/components/ui/TemplateErrorBoundary';
import { DepEdLessonPlan } from '@/types';

interface LessonPlanPreviewProps {
  data: DepEdLessonPlan | null;
  onReset?: () => void;
}

export function LessonPlanPreview({ data, onReset }: LessonPlanPreviewProps) {
  return (
    <TemplateErrorBoundary fallbackTitle="Lesson Plan Document Preview Notice" onReset={onReset}>
      <LessonPreview data={data} onReset={onReset} />
    </TemplateErrorBoundary>
  );
}

export default LessonPlanPreview;
