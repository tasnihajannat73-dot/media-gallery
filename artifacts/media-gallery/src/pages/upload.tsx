import { useState, useRef, useCallback } from 'react';
import { UploadCloud, File as FileIcon, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MEDIA_BUCKET } from '@/hooks/use-media';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

interface UploadItem {
  id: string;
  file: File;
  progress: number;
  state: UploadState;
  error?: string;
}

export function UploadPage() {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newUploads = Array.from(files).map((file) => ({
      id: `${Date.now()}-${file.name}`,
      file,
      progress: 0,
      state: 'idle' as UploadState,
    }));

    setUploads((prev) => [...newUploads, ...prev]);

    newUploads.forEach((item) => {
      startUpload(item);
    });
  }, []);

  const startUpload = async (item: UploadItem) => {
    setUploads((prev) =>
      prev.map((u) => (u.id === item.id ? { ...u, state: 'uploading' } : u))
    );

    try {
      const filePath = `${Date.now()}-${item.file.name}`;
      
      const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(filePath, item.file, {
        upsert: true,
        // @ts-ignore - Some versions of supabase-js types might not include this yet, but we are instructed to use it
        onUploadProgress: (progressEvent: any) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            setUploads((prev) =>
              prev.map((u) => (u.id === item.id ? { ...u, progress: percent } : u))
            );
          }
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      setUploads((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, state: 'success', progress: 100 } : u))
      );
      toast.success(`${item.file.name} uploaded successfully`);
    } catch (err: any) {
      setUploads((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, state: 'error', error: err.message } : u))
      );
      toast.error(`Failed to upload ${item.file.name}: ${err.message}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleFiles(e.dataTransfer.files);
  };

  const removeUpload = (id: string) => {
    setUploads((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto flex flex-col h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Upload Media</h1>
        <p className="text-muted-foreground">Add images and videos to your media vault.</p>
      </div>

      <div
        className="border-2 border-dashed border-border rounded-lg bg-card/50 hover:bg-card transition-colors flex flex-col items-center justify-center p-12 text-center cursor-pointer min-h-[300px]"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        data-testid="upload-dropzone"
      >
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
          <UploadCloud className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Click to select or drag and drop</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Supports JPG, PNG, GIF, WEBP, SVG, MP4, WEBM, and MOV files.
        </p>
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          multiple
          accept="image/*,video/mp4,video/webm,video/quicktime"
          data-testid="upload-input"
        />
      </div>

      {uploads.length > 0 && (
        <div className="mt-8 space-y-4">
          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Recent Uploads</h4>
          <div className="space-y-3">
            {uploads.map((upload) => (
              <div
                key={upload.id}
                className="flex items-center p-4 border rounded-md bg-card shadow-sm gap-4"
                data-testid={`upload-item-${upload.id}`}
              >
                <div className="w-10 h-10 rounded bg-muted flex items-center justify-center shrink-0">
                  <FileIcon className="w-5 h-5 text-muted-foreground" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-sm font-medium truncate" title={upload.file.name}>
                      {upload.file.name}
                    </p>
                    <span className="text-xs text-muted-foreground ml-2">
                      {upload.state === 'uploading' && `${upload.progress}%`}
                      {upload.state === 'success' && 'Done'}
                      {upload.state === 'error' && 'Failed'}
                    </span>
                  </div>
                  
                  {upload.state === 'uploading' && (
                    <Progress value={upload.progress} className="h-1.5" />
                  )}
                  {upload.state === 'error' && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {upload.error}
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex items-center">
                  {upload.state === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  ) : upload.state === 'error' ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive w-8 h-8"
                      onClick={() => removeUpload(upload.id)}
                      data-testid={`button-remove-${upload.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  ) : (
                    <div className="w-5 h-5" /> // placeholder for alignment during upload
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
