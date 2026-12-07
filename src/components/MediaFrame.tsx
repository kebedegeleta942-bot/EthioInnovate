import { useState } from 'react';
import { Layers } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title: string;
  subtitle?: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
}

export function MediaFrame({
  src,
  alt,
  title,
  subtitle,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={className}>
      <div
        className={`relative w-full overflow-hidden bg-slate-100 dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] ${aspectClass}`}
      >
        {src && !failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#F5F7FA] via-[#E8EEF7] to-[#DCE7F5] dark:from-[#101C35] dark:via-[#162442] dark:to-[#1B2F56] text-[#172033] dark:text-slate-100">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-widest uppercase text-[#64748B] dark:text-slate-400">
                EthioInnovate Technical Record
              </span>
              <Layers className="w-5 h-5 text-[#174EA6] dark:text-[#00A6C8]" aria-hidden="true" />
            </div>
            <div>
              {subtitle && (
                <p className="text-xs font-medium text-[#174EA6] dark:text-[#00A6C8] mb-1">
                  {subtitle}
                </p>
              )}
              <p className="font-serif text-lg font-medium text-[#172033] dark:text-slate-100 leading-snug line-clamp-2">
                {title}
              </p>
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-[#64748B] dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
