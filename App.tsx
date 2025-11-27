import React, { Suspense } from 'react';
import { World } from './components/World';
import { UI } from './components/UI';
import { Loader2 } from 'lucide-react';

const LoadingScreen = () => (
  <div className="flex h-screen w-screen items-center justify-center bg-black text-white flex-col gap-4">
    <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
    <div className="text-xl font-mono">Initializing Voxel Engine...</div>
  </div>
);

function App() {
  return (
    <div className="relative w-full h-full bg-black">
      <Suspense fallback={<LoadingScreen />}>
        <World />
      </Suspense>
      <UI />
    </div>
  );
}

export default App;
