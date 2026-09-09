import { useEffect, useRef, useState } from 'react'

import Dialog from '@/components/Dialog'
import Placeholder from '@/components/Placeholder'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { TextArea } from '@/components/ui/Input'
import { savePost, uploadImage } from '@/lib/actions'
import { cloudinaryFitUrl } from '@/lib/images'
import { useAppState } from '@/lib/store'
import type { Post } from '@/lib/types'

interface UploadDialogProps {
  onClose: () => void
  /** Set when editing an existing post rather than creating one. */
  post?: Post | null
}

export const UploadDialog = ({ onClose, post }: UploadDialogProps) => {
  const { uploading } = useAppState()
  const fileInput = useRef<HTMLInputElement | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [desc, setDesc] = useState(post?.desc ?? '')
  const [nsfw, setNsfw] = useState(post?.nsfw ?? false)
  const [saving, setSaving] = useState(false)

  useEffect(
    () => () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl]
  )

  const pick = (picked: File | undefined) => {
    if (!picked) return
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    setFile(picked)
    setPreviewUrl(URL.createObjectURL(picked))
  }

  const imageUrl = previewUrl || (post?.url ? cloudinaryFitUrl(post.url, 1200) : null)

  const publish = async () => {
    setSaving(true)
    const url = file ? await uploadImage(file, 'post') : post?.url
    if (!url) {
      setSaving(false)
      return
    }

    const saved = await savePost({ id: post?.id, url, desc, nsfw })
    setSaving(false)
    if (saved) onClose()
  }

  return (
    <Dialog label={post ? 'Edit post' : 'Upload a post'} onClose={onClose}>
      <div className="flex flex-col gap-3 py-6">
        <input
          accept="image/*"
          className="sr-only"
          onChange={event => pick(event.target.files?.[0])}
          ref={fileInput}
          type="file"
        />

        <button
          className="flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface"
          onClick={() => fileInput.current?.click()}
          type="button"
        >
          {uploading === 'post' ? (
            <Placeholder icon="yin-yang" spin title="Uploading" />
          ) : imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="" className="size-full object-cover" src={imageUrl} />
          ) : (
            <Placeholder icon="plus-circle" title="Upload Image" />
          )}
        </button>

        {imageUrl && (
          <TextArea
            aria-label="Description"
            onChange={event => setDesc(event.target.value)}
            placeholder="Type your description"
            value={desc}
          />
        )}

        {imageUrl && desc && (
          <>
            <Button
              aria-pressed={nsfw}
              className="justify-start"
              onClick={() => setNsfw(current => !current)}
              tone="stop"
              variant="text"
            >
              <Icon name={nsfw ? 'check-circle' : 'circle'} size={26} />
              <span>NSFW (not suitable for work)</span>
            </Button>

            <Button
              disabled={saving}
              label={post ? 'Update' : 'Ready to make it public?'}
              onClick={() => void publish()}
              variant="submit"
            />
          </>
        )}
      </div>
    </Dialog>
  )
}

export default UploadDialog
