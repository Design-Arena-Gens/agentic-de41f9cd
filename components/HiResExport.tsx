'use client';
import { useStore } from '@/store/useStore';

export function HiResExport({ width, height, busy }: { width: number; height: number; busy: boolean }) {
  const { exporter } = useStore();
  const onClick = async () => {
    if (!exporter || busy) return;
    const blob = await exporter(width, height);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prime-baby-${width}x${height}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  return (
    <button onClick={onClick} disabled={!exporter || busy}>
      {busy ? 'Rendering?' : `Export ${width}?${height} PNG`}
    </button>
  );
}

