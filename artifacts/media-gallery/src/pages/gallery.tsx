import { useState } from 'react';
import { useListMedia, useDeleteMedia, getPublicUrl } from '@/hooks/use-media';
import { Trash2, Image as ImageIcon, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocation } from 'wouter';

export function GalleryPage() {
  const { data: files, isLoading, isError } = useListMedia();
  const deleteMedia = useDeleteMedia();
  const [, setLocation] = useLocation();

  const handleDelete = (fileName: string) => {
    if (confirm("আপনি কি নিশ্চিত এই ছবিটি ডিলিট করতে চান?")) {
      deleteMedia.mutate(fileName);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      {/* ১. ব্যাক বাটন এবং হেডার সেকশন */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <Button 
          onClick={() => setLocation('/')} 
          variant="outline"
          className="gap-2"
        >
          ⬅ Back to Upload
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
          মিডিয়া ফাইল লোড করতে সমস্যা হয়েছে।
        </div>
      )}

      {/* খালি গ্যালারি অবস্থা */}
      {!isLoading && files?.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-500 font-medium">কোনো ফাইল আপলোড করা হয়নি</p>
        </div>
      )}

      {/* ২. মিডিয়া গ্রিড ও সরাসরি ডিলিট বাটন */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {files?.map((file) => {
          const isVideo = file.name.match(/\.(mp4|webm|ogg|mov)$/i);
          const fileUrl = getPublicUrl(file.name);

          return (
            <div key={file.name} className="relative group border rounded-xl overflow-hidden bg-card shadow-sm hover:shadow-md transition">
              {/* প্রিভিউ */}
              <div className="h-36 w-full overflow-hidden bg-black/5 flex items-center justify-center">
                {isVideo ? (
                  <video src={fileUrl} className="w-full h-full object-cover" />
                ) : (
                  <img src={fileUrl} alt={file.name} className="w-full h-full object-cover" />
                )}
              </div>

              {/* ফাইল টাইপ আইকন ও ডিলিট বাটন */}
              <div className="p-3 flex items-center justify-between bg-white">
                <div className="flex items-center text-xs text-gray-500 truncate max-w-[100px]">
                  {isVideo ? <Film className="w-3 h-3 mr-1" /> : <ImageIcon className="w-3 h-3 mr-1" />}
                  <span className="truncate">{file.name}</span>
                </div>

                {/* সরাসরি ডিলিট করার বাটন */}
                <Button 
                  variant="destructive" 
                  size="icon"
                  className="h-8 w-8"
                  disabled={deleteMedia.isPending}
                  onClick={() => handleDelete(file.name)}
                  title="Delete File"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}