import { useState } from 'react'

export default function ImagenProducto({ src, alt, className = '' }) {
  const [falla, setFalla] = useState(false)

  if (!src || falla) {
    return (
      <div
        className={`flex items-center justify-center bg-neutral-100 text-neutral-300 ${className}`}
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className="h-10 w-10"
          fill="currentColor"
        >
          <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z" />
        </svg>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFalla(true)}
      className={className}
      loading="lazy"
    />
  )
}
