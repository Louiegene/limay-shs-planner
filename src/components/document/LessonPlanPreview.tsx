'use client';

import React from 'react';
import LessonPreview from '@/components/preview/LessonPreview';
import { TemplateErrorBoundary } from '@/components/ui/TemplateErrorBoundary';
import { DepEdLessonPlan } from '@/types';

interface LessonPlanPreviewProps {
  data: DepEdLessonPlan | null;
}

export function LessonPlanPreview({ data }: LessonPlanPreviewProps) {
  return (
    <TemplateErrorBoundary fallbackTitle="Lesson Plan Document Preview Notice">
      <LessonPreview data={data} />
    </TemplateErrorBoundary>
  );
}

export default LessonPlanPreview;
