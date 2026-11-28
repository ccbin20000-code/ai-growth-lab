import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import {
  compressAndStripImage,
  getAttachmentsByIds,
  saveAttachmentToIdb,
  type StoredAttachmentBlob,
} from '../lib/indexedDb';
import type { MissionAttachmentMeta } from '../types/growth';

interface PhotoAttachmentFieldProps {
  childId: string;
  date: string;
  missionId: string;
  attachmentIds: string[];
  onAdded: (meta: MissionAttachmentMeta) => void;
  onRemoved: (attachmentId: string) => void | Promise<void>;
  disabled?: boolean;
  compact?: boolean;
}

export const PhotoAttachmentField: React.FC<PhotoAttachmentFieldProps> = ({
  childId,
  date,
  missionId,
  attachmentIds,
  onAdded,
  onRemoved,
  disabled = false,
  compact = false,
}) => {
  const [previews, setPreviews] = useState<StoredAttachmentBlob[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const albumInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    getAttachmentsByIds(attachmentIds).then((items) => {
      if (active) setPreviews(items);
    });
    return () => {
      active = false;
    };
  }, [attachmentIds]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const targetFiles = Array.from(files).slice(0, 4);
      for (const file of targetFiles) {
        const { dataUrl, sizeBytes, mimeType } = await compressAndStripImage(file);
        const id = `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const createdAt = new Date().toISOString();
        await saveAttachmentToIdb({
          id,
          dataUrl,
          fileName: file.name,
          mimeType,
          sizeBytes,
          createdAt,
        });

        if (replacingId) {
          await onRemoved(replacingId);
          setReplacingId(null);
        }

        onAdded({
          id,
          childId,
          date,
          missionId,
          fileName: file.name,
          mimeType,
          sizeBytes,
          createdAt,
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '사진 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      if (albumInputRef.current) albumInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled || uploading}
        />
        <input
          ref={albumInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled || uploading}
        />

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => {
            setReplacingId(null);
            cameraInputRef.current?.click();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 min-h-[40px] whitespace-nowrap"
        >
          <Camera className="w-3.5 h-3.5 text-slate-500" />
          카메라 촬영 (선택 사항)
        </button>

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => {
            setReplacingId(null);
            albumInputRef.current?.click();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 min-h-[40px] whitespace-nowrap"
        >
          <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
          앨범에서 선택 (선택 사항)
        </button>

        {uploading && <span className="text-xs text-[#8B5CF6] font-medium">이미지 압축 및 저장 중...</span>}
      </div>

      {!compact && (
        <p className="text-xs text-slate-500">
          사진 첨부는 선택 사항이며, 첨부하지 않아도 미션을 완료하고 동일한 포인트를 받을 수 있습니다. 첨부 사진은 위치정보(EXIF)를 자동 제거해 브라우저(IndexedDB)에만 저장되며 AI로 자동 전송되지 않습니다.
        </p>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {previews.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {previews.map((img) => (
            <div key={img.id} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]">
              <img
                src={img.dataUrl}
                alt={img.fileName || '활동 첨부 사진'}
                className="w-full h-full object-cover"
              />
              {!disabled && (
                <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/70 to-transparent flex justify-end gap-1">
                  <button
                    type="button"
                    title="사진 교체"
                    onClick={() => {
                      setReplacingId(img.id);
                      albumInputRef.current?.click();
                    }}
                    className="p-1.5 rounded-lg bg-white/90 text-slate-700 hover:bg-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="사진 삭제"
                    onClick={() => onRemoved(img.id)}
                    className="p-1.5 rounded-lg bg-white/90 text-rose-600 hover:bg-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
