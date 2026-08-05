import { useState } from 'react';
import { useListMedia, useDeleteMedia, getPublicUrl, type FileObject } from '@/hooks/use-media';
import { format } from 'date-fns';
import { Trash2, Image as ImageIcon, Film, X, ExternalLink, Calendar, HardDrive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

export function GalleryPage() {
  const { data: files, isLoading, isError, error } = useListMedia();
  const deleteMedia = useDeleteMedia();
  const [selectedFile, setSelectedFile] = useState<FileObject | null>(null);

  const formatSize = (bytes?: number) => {
    if (bytes === undefined) return 'Unknown size';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const isVideo = (file: FileObject) => {
    const mime = file.metadata?.mimetype || '';
    if (mime.startsWith('video/')) return true;
    const ext = file.name.split('.').pop()?.toLowerCase();
    return ['mp4', 'webm', 'mov'].includes(ext || '');
  };

  const handleDelete = (e: React.MouseEvent, file: FileObject) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${file.name}"?`)) {
      deleteMedia.mutate(file.name);
      if (selectedFile?.id === file.id) {
        setSelectedFile(null);
      }
    }
  };

  if (isError) {
    return (
      <div className="p-10 text-center">
        <p className="text-destructive mb-2">Error loading gallery</p>
        <p className="text-muted-foreground text-sm">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 h-full flex flex-col">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Gallery</h1>
          <p className="text-muted-foreground">Manage your uploaded media files.</p>
        </div>
        <div className="text-sm text-muted-foreground font-mono bg-muted px-3 py-1 rounded">
          {files ? files.length : 0} items
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-md w-full" />
          ))}
        </div>
      ) : files?.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-10 border-2 border-dashed rounded-lg bg-card/30">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <ImageIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium mb-1">No media found</h3>
          <p className="text-muted-foreground">Upload some files to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-20">
          {files?.map((file) => {
            const url = getPublicUrl(file.name);
            const video = isVideo(file);

            return (
              <div
                key={file.id}
                className="group relative aspect-square rounded-md overflow-hidden bg-muted border cursor-pointer hover:ring-2 hover:ring-primary hover:ring-offset-2 transition-all"
                onClick={() => setSelectedFile(file)}
                data-testid={`gallery-item-${file.id}`}
              >
                {video ? (
                  <video
                    src={url}
                    className="w-full h-full object-cover"
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={url}
                    alt={file.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
                
                {/* Overlay overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="flex justify-end">
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-7 w-7 bg-destructive/90 hover:bg-destructive"
                      onClick={(e) => handleDelete(e, file)}
                      data-testid={`button-delete-${file.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="text-white">
                    <div className="flex items-center gap-1.5 mb-1">
                      {video ? <Film className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
                      <span className="text-xs font-medium truncate drop-shadow-md">{file.name}</span>
                    </div>
                    <span className="text-[10px] text-white/80 block drop-shadow-md">{formatSize(file.metadata?.size)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <Dialog open={!!selectedFile} onOpenChange={(open) => !open && setSelectedFile(null)}>
        <DialogContent className="max-w-5xl w-full p-0 overflow-hidden bg-black/95 border-none shadow-2xl flex flex-col md:flex-row h-[90vh] md:h-[80vh]">
          {/* We must include Title and Description for screen readers to avoid console warnings */}
          <DialogTitle className="sr-only">{selectedFile?.name}</DialogTitle>
          <DialogDescription className="sr-only">Preview of {selectedFile?.name}</DialogDescription>

          {/* Media Preview Area */}
          <div className="flex-1 bg-black flex items-center justify-center relative min-h-0">
            {selectedFile && (
              <>
                {isVideo(selectedFile) ? (
                  <video
                    src={getPublicUrl(selectedFile.name)}
                    controls
                    autoPlay
                    className="max-w-full max-h-full"
                    data-testid="lightbox-video"
                  />
                ) : (
                  <img
                    src={getPublicUrl(selectedFile.name)}
                    alt={selectedFile.name}
                    className="max-w-full max-h-full object-contain"
                    data-testid="lightbox-image"
                  />
                )}
              </>
            )}
            <DialogClose className="absolute top-4 left-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors md:hidden">
              <X className="w-5 h-5" />
            </DialogClose>
          </div>

          {/* Metadata Sidebar */}
          <div className="w-full md:w-80 bg-card text-card-foreground p-6 flex flex-col border-t md:border-t-0 md:border-l shrink-0 overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-xl font-semibold break-all leading-tight pr-4">
                {selectedFile?.name}
              </h2>
              <DialogClose className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors hidden md:flex shrink-0">
                <X className="w-5 h-5" />
              </DialogClose>
            </div>

            <div className="space-y-6 flex-1">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <HardDrive className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">File Size</p>
                    <p className="text-sm">{formatSize(selectedFile?.metadata?.size)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Uploaded</p>
                    <p className="text-sm">
                      {selectedFile?.created_at && format(new Date(selectedFile.created_at), 'PPP pp')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  {isVideo(selectedFile!) ? (
                    <Film className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  ) : (
                    <ImageIcon className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">MIME Type</p>
                    <p className="text-sm font-mono bg-muted px-1.5 py-0.5 rounded inline-block">
                      {selectedFile?.metadata?.mimetype || 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3 pt-6 border-t">
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a href={selectedFile ? getPublicUrl(selectedFile.name) : '#'} target="_blank" rel="noreferrer" data-testid="link-external">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open original
                </a>
              </Button>
              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={(e) => {
                  if (selectedFile) handleDelete(e, selectedFile);
                }}
                disabled={deleteMedia.isPending}
                data-testid="button-delete-lightbox"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {deleteMedia.isPending ? 'Deleting...' : 'Delete file'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
