import { useState, useEffect } from 'react';
import { useListMedia, useDeleteMedia, getPublicUrl } from '@/hooks/use-media';
import { Trash2, Image as ImageIcon, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocation } from 'wouter';

export function GalleryPage() {
  const { data: files, isLoading, isError, refetch } = useListMedia();
  const deleteMedia = useDeleteMedia();
  const [, setLocation] = useLocation();

  // গ্যালারি পেজে আসলেই রিফ্রেশ হয়ে নতুন ফাইল লোড হবে
  useEffect(() => {
    refetch();
  }, []);

  const handleDelete = (fileName: string) => {
    if (confirm("আপনি কি নিশ্চিত এই ছবিটি ডিলিট করতে চান?")) {
      deleteMedia.mutate(fileName);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      {/* ১. ব্যাক বাটন এবং হেডার */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <Button
          onClick={() => setLocation('/')}
          variant="outline"
          className="gap-2"
        >
          ← Back to Upload
        </Button>
        <h1 className="text-2xl font-bold">Media Gallery</h1>
      </div>

      {/* লোডিং অবস্থা */}
      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      )}

      {/* এরর অবস্থা */}
      {isError && (
        <div className="text-center py-10 text-red-500">
          মিডিয়া ফাইল লোড করতে সমস্যা হয়েছে।
        </div>
      )}

      {/* খালি গ্যালারি অবস্থা */}
      {!isLoading && files?.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-500 font-medium">কোনো ফাইল আপলোড করা হয়নি</p>
        </div>
      )}

      {/* ২. মিডিয়া গ্রিড ও সরাসরি ডিলিট বাটন */}
      {!isLoading && files && files.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {files.map((file) => {
            const isVideo = file.name.match(/\.(mp4|webm|ogg|mov)$/i);
            const fileUrl = getPublicUrl(file.name);

            return (
              <div key={file.name} className="relative group border rounded-lg overflow-hidden bg-background shadow-sm">
                {isVideo ? (
                  <video src={fileUrl} controls className="w-full h-40 object-cover" />
                ) : (
                  <img src={fileUrl} alt={file.name} className="w-full h-40 object-cover" />
                )}
                <div className="p-2 flex justify-between items-center bg-card border-t">
                  <span className="text-xs truncate max-w-[100px]">{file.name}</span>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleDelete(file.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default GalleryPage;