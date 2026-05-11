import { useState } from "react";

interface ImgWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  fallback?: string;
  alt: string;
}

const GENERIC_FALLBACK = "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800&q=80";

export default function ImgWithFallback({
  src,
  fallback,
  alt,
  className,
  loading = "lazy",
  ...props
}: ImgWithFallbackProps) {
  const [errored, setErrored] = useState(false);
  const [fallbackErrored, setFallbackErrored] = useState(false);

  const currentSrc = errored
    ? fallbackErrored
      ? GENERIC_FALLBACK
      : (fallback ?? GENERIC_FALLBACK)
    : src;

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => {
        if (!errored) setErrored(true);
        else if (!fallbackErrored) setFallbackErrored(true);
      }}
      {...props}
    />
  );
}
