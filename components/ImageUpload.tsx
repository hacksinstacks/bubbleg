'use client';

import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';

interface ImageUploadProps {
  onUploadComplete: (url: string) => void;
}

export default function ImageUpload({ onUploadComplete }: ImageUploadProps) {
  const { t } = useTranslation('common');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (response.ok) {
        const { data } = await response.json();
        onUploadComplete(data.secure_url);
      } else {
        alert('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-black text-[#212121]">
        {t('admin.productImage')}
      </label>

      {preview ? (
        <div className="relative h-64 w-full overflow-hidden rounded-[8px] border-2 border-[#212121] bg-[#EEDAC1]">
          <Image
            src={preview}
            alt="Preview"
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="cursor-pointer rounded-[8px] border-2 border-dashed border-[#A62446] bg-[#FFF8DD] p-6 text-center transition-colors hover:bg-[#FFE194]">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="image-input"
          />
          <label htmlFor="image-input" className="cursor-pointer">
            <div className="mx-auto mb-3 inline-flex rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] px-4 py-2 text-2xl font-black text-[#A62446]">
              BG
            </div>
            <p className="font-black text-[#212121]">{t('admin.uploadImage')}</p>
          </label>
        </div>
      )}

      {loading && <p className="text-sm font-bold text-[#A62446]">{t('common.loading')}</p>}
    </div>
  );
}
