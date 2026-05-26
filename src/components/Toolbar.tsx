import { Download, FileVideo, FolderOpen, RotateCcw } from 'lucide-react';
import { useRef } from 'react';

type ToolbarProps = {
  mediaName?: string;
  mediaKind?: 'image' | 'video';
  hasMedia: boolean;
  isExportingVideo: boolean;
  onUpload: (file: File) => void;
  onResetPanel: () => void;
  onExport: () => void;
  onExportVideo: () => void;
};

export function Toolbar({
  mediaName,
  mediaKind,
  hasMedia,
  isExportingVideo,
  onUpload,
  onResetPanel,
  onExport,
  onExportVideo,
}: ToolbarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark">A</div>
        <div className="min-w-0">
          <h1>Alternate Reality</h1>
          <p>{mediaName ? `${mediaName}${mediaKind === 'video' ? ' · Video' : ' · Image'}` : 'No media selected'}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept="image/*,video/*"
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
          Upload Media
        </button>
        <button className="editor-button" disabled={!hasMedia} onClick={onResetPanel}>
          <RotateCcw size={16} />
          Reset Panel
        </button>
        <button className="editor-button editor-button-primary" disabled={!hasMedia} onClick={onExport}>
          <Download size={16} />
          Export PNG
        </button>
        {mediaKind === 'video' ? (
          <button className="editor-button editor-button-primary" disabled={!hasMedia || isExportingVideo} onClick={onExportVideo}>
            <FileVideo size={16} />
            {isExportingVideo ? 'Exporting' : 'Export Video'}
          </button>
        ) : null}
      </div>
    </header>
  );
}
