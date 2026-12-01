import { useState } from "react";
import { getUserInitials } from "@/utils/authUtils";

interface UserAvatarProps {
  src?: string;
  name: string;
  className?: string;
}

export default function UserAvatar({ src, name, className = "h-10 w-10" }: UserAvatarProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = src?.trim();
  const showImage = source && source !== "null" && source !== "undefined" && source !== failedSource;

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-50 text-sm font-medium text-violet-700 ring-1 ring-violet-100 ${className}`}>
      <span aria-hidden="true">{getUserInitials(name)}</span>
      {showImage && (
        <img
          src={source}
          alt={name}
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setFailedSource(source)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
}
