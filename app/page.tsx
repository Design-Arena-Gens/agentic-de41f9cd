/* eslint-disable react/no-unknown-property */
'use client';

import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { useStore } from '@/store/useStore';
import { HiResExport } from '@/components/HiResExport';

const SceneCanvas = dynamic(() => import('@/components/SceneCanvas'), { ssr: false });

export default function Page() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const { setLabelTexture, resetScene } = useStore();

  return (
    <>
      <SceneCanvas onRenderStart={() => setBusy(true)} onRenderEnd={() => setBusy(false)} />
      <div className="ui">
        <h1>Prime Baby CGI</h1>
        <div className="row">
          <label htmlFor="labelUpload">Upload Product Image</label>
          <input
            id="labelUpload"
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = URL.createObjectURL(file);
              setLabelTexture(url);
            }}
          />
          <button onClick={() => resetScene()}>Reset</button>
        </div>
        <div className="row">
          <HiResExport width={3200} height={4000} busy={busy} />
        </div>
      </div>
      <div className="credit">3200 ? 4000 PNG ? 4:5 ? Night moonlight</div>
    </>
  );
}

