'use client';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  customRoot?: { label: string; href: string };
}

export function Breadcrumbs({ items, customRoot }: BreadcrumbsProps) {
  const pathname = usePathname();
  
  // Auto-generate if no items provided
  const generateItems = () => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, index) => {
      const href = '/' + parts.slice(0, index + 1).join('/');
      // Capitalize and format part
      const label = part
        .replace(/-/g, ' ')
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .replace(/^\w/, (c) => c.toUpperCase());
      return { label, href };
    });
  };

  const breadcrumbs = items || generateItems();
  const root = customRoot || { label: 'Home', href: '/' };

  return (
    <nav className="flex items-center gap-2 text-xs font-semibold mb-4 overflow-x-auto whitespace-nowrap pb-1 scrollbar-hide">
      <Link 
        href={root.href}
        className="flex items-center gap-1.5 transition-colors hover:text-[#F5A623]"
        style={{ color: '#9AA3B5' }}
      >
        <Home size={12} />
        <span>{root.label}</span>
      </Link>

      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;
        return (
          <div key={item.href} className="flex items-center gap-2">
            <ChevronRight size={12} style={{ color: '#D8DDE8' }} />
            {isLast ? (
              <span style={{ color: '#0B1D3A' }}>{item.label}</span>
            ) : (
              <Link 
                href={item.href}
                className="transition-colors hover:text-[#F5A623]"
                style={{ color: '#9AA3B5' }}
              >
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
