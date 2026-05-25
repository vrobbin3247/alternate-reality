import { Download, ImagePlus, RotateCcw } from 'lucide-react';
import { useRef } from 'react';

type ToolbarProps = {
  imageName?: string;
  hasImage: boolean;
  onUpload: (file: File) => void;
  onResetPanel: () => void;
  onExport: () => void;
};

export function Toolbar({ imageName, hasImage, onUpload, onResetPanel, onExport }: ToolbarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="flex flex-col gap-3 border-b border-white/10 bg-neutral-950/95 px-4 py-3 backdrop-blur md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-base font-semibold text-white">Alternate Reality</h1>
        <p className="mt-0.5 max-w-xl truncate text-xs text-neutral-400">
          {imageName ?? 'One image, one editable poster panel'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onUpload(file);
            }
            event.currentTarget.value = '';
          }}
        />
        <button className="editor-button editor-button-primary" onClick={() => inputRef.current?.click()}>
          <ImagePlus size={17} />
          Upload
        </button>
        <button className="editor-button" disabled={!hasImage} onClick={onResetPanel}>
          <RotateCcw size={16} />
          Reset Panel
        </button>
        <button className="editor-button" disabled={!hasImage} onClick={onExport}>
          <Download size={16} />
          Export PNG
        </button>
      </div>
    </header>
  );
}
