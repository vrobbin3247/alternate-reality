import { Download, FolderOpen, RotateCcw } from 'lucide-react';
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
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark">A</div>
        <div className="min-w-0">
          <h1>Alternate Reality</h1>
          <p>{imageName ?? 'No image selected'}</p>
        </div>
      </div>

      <div className="topbar-actions">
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
        <button className="editor-button" onClick={() => inputRef.current?.click()}>
          <FolderOpen size={17} />
          Upload
        </button>
        <button className="editor-button" disabled={!hasImage} onClick={onResetPanel}>
          <RotateCcw size={16} />
          Reset Panel
        </button>
        <button className="editor-button editor-button-primary" disabled={!hasImage} onClick={onExport}>
          <Download size={16} />
          Export PNG
        </button>
      </div>
    </header>
  );
}
