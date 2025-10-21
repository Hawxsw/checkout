import Result from '@/components/result';
import { Suspense } from 'react';

export default function ResultRoute() {
  return (
    <Suspense fallback={null}>
      <Result />
    </Suspense>
  );
}


