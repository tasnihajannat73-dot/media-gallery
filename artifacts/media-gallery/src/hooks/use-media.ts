import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useEffect } from 'react';
import { toast } from 'sonner';

export interface FileObject {
  name: string;
  bucket_id: string;
  owner: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: Record<string, any>;
}

export const MEDIA_BUCKET = 'media';

export function useInitializeBucket() {
  useEffect(() => {
    async function init() {
      try {
        const { data, error } = await supabase.storage.getBucket(MEDIA_BUCKET);
        if (error && error.message.includes('not found')) {
          await supabase.storage.createBucket(MEDIA_BUCKET, { public: true });
        }
      } catch (err) {
        // Silently ignore if already exists or other non-fatal issues
      }
    }
    init();
  }, []);
}

 export function useListMedia() {
   return useQuery({
     queryKey: ['media'],
     queryFn: async () => {
       const { data, error } = await supabase.storage
         .from(MEDIA_BUCKET)
         .list('', {
           sortBy: { column: 'created_at', order: 'desc' },
         });

       if (error) throw new Error(error.message);
       return data as FileObject[];
     },
     refetchInterval: 2000,
   });
 }

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (filePath: string) => {
      const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([filePath]);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
      toast.success('File deleted successfully');
    },
    onError: (err: any) => {
      toast.error(`Failed to delete file: ${err.message}`);
    },
  });
}

export function getPublicUrl(filePath: string) {
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath).data.publicUrl;
}
