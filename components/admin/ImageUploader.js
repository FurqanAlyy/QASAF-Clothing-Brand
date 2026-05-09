'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { Upload, X, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

// Extracts Cloudinary public_id from a secure_url
function getPublicId(url) {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/)
  return match ? match[1] : null
}

export default function ImageUploader({ value = [], onChange }) {
  const { accessToken, refreshToken } = useAuthStore()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  // Track URLs uploaded this session so we can clean them up from Cloudinary on remove
  const sessionUploads = useRef(new Set())
  const inputRef = useRef(null)

  const uploadFile = useCallback(
    async (file) => {
      const formData = new FormData()
      formData.append('file', file)

      const attemptUpload = async (token) =>
        fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })

      let res = await attemptUpload(accessToken)

      if (res.status === 401) {
        const newToken = await refreshToken()
        if (!newToken) throw new Error('Session expired — please log in again')
        res = await attemptUpload(newToken)
      }

      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Upload failed')
      return data.url
    },
    [accessToken, refreshToken]
  )

  const handleFiles = useCallback(
    async (files) => {
      if (!files?.length) return

      const imageFiles = Array.from(files).filter((f) => {
        if (!f.type.startsWith('image/')) {
          toast.error(`${f.name} is not an image`)
          return false
        }
        if (f.size > 10 * 1024 * 1024) {
          toast.error(`${f.name} exceeds the 10 MB limit`)
          return false
        }
        return true
      })

      if (!imageFiles.length) return

      setUploading(true)
      const uploaded = []

      for (const file of imageFiles) {
        try {
          const url = await uploadFile(file)
          sessionUploads.current.add(url)
          uploaded.push(url)
        } catch (err) {
          toast.error(`${file.name}: ${err.message}`)
        }
      }

      if (uploaded.length) onChange([...value, ...uploaded])
      setUploading(false)
    },
    [uploadFile, value, onChange]
  )

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragging(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles]
  )

  const handleRemove = useCallback(
    async (url, index) => {
      onChange(value.filter((_, i) => i !== index))

      // Only destroy from Cloudinary if uploaded this session (avoids breaking existing saved images)
      if (sessionUploads.current.has(url)) {
        sessionUploads.current.delete(url)
        const publicId = getPublicId(url)
        if (publicId) {
          try {
            const token = accessToken
            await fetch(`/api/upload?publicId=${encodeURIComponent(publicId)}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            })
          } catch {
            // best-effort cleanup; orphan can be removed via Cloudinary dashboard
          }
        }
      }
    },
    [value, onChange, accessToken]
  )

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed transition-colors py-10 ${
          uploading
            ? 'cursor-not-allowed border-neutral-200 dark:border-neutral-800'
            : dragging
            ? 'cursor-copy border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-900/50'
            : 'cursor-pointer border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }}
        />
        {uploading ? (
          <>
            <Loader2 size={28} className="text-neutral-400 animate-spin" />
            <p className="text-sm text-neutral-500">Uploading to Cloudinary…</p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
              <Upload size={20} className="text-neutral-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                Drag & drop images here, or click to browse
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                PNG, JPG, WebP — up to 10 MB each
              </p>
            </div>
          </>
        )}
      </div>

      {/* Preview grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {value.map((url, i) => (
            <div
              key={`${url}-${i}`}
              className="relative group aspect-square rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900"
            >
              <Image
                src={url}
                alt={`Product image ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 25vw, 150px"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
              <button
                type="button"
                onClick={() => handleRemove(url, i)}
                className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 text-neutral-900 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
              >
                <X size={13} />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold bg-neutral-900/80 text-white px-1.5 py-0.5 rounded-md">
                  Main
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
