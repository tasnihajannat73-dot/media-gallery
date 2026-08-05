import { Link, useLocation } from 'wouter';
import { Upload, ImageIcon, HardDrive } from 'lucide-react';
import { useInitializeBucket } from '@/hooks/use-media';

export function Layout({ children }: { children: React.ReactNode }) {
  useInitializeBucket();
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-sidebar shrink-0 flex flex-col">
        <div className="p-6 pb-2 md:pb-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
            <HardDrive className="w-4 h-4" />
          </div>
          <span className="font-semibold tracking-tight text-lg">MediaVault</span>
        </div>
        
        <nav className="flex md:flex-col px-4 md:px-3 pb-4 md:pb-0 gap-1 overflow-x-auto">
          <Link 
            href="/"
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer select-none whitespace-nowrap
              ${location === '/' ? 'bg-primary text-primary-foreground font-medium shadow-sm' : 'text-sidebar-foreground hover:bg-sidebar-accent'}`}
            data-testid="nav-upload"
          >
            <Upload className="w-4 h-4" />
            Upload
          </Link>
          <Link 
            href="/gallery"
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer select-none whitespace-nowrap
              ${location === '/gallery' ? 'bg-primary text-primary-foreground font-medium shadow-sm' : 'text-sidebar-foreground hover:bg-sidebar-accent'}`}
            data-testid="nav-gallery"
          >
            <ImageIcon className="w-4 h-4" />
            Gallery
          </Link>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto relative">
        {children}
      </main>
    </div>
  );
}
