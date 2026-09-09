import { useState } from 'react'

import Dialog from '@/components/Dialog'
import Button from '@/components/ui/Button'
import { TextArea } from '@/components/ui/Input'
import { saveProfile } from '@/lib/actions'
import type { Profile } from '@/lib/types'

interface AboutEditorProps {
  profile?: Profile | null
  onClose: () => void
}

const PLACEHOLDER = `We support markdown

# h1
## h2
### h3

*italic*
**bold**

Link:
[Title](https://www.example.com)

More details:
www.markdownguide.org`

export const AboutEditor = ({ profile, onClose }: AboutEditorProps) => {
  const [about, setAbout] = useState(profile?.about ?? '')

  return (
    <Dialog label="Edit your about page" onClose={onClose}>
      <div className="flex flex-col gap-3 py-6">
        <TextArea
          aria-label="About"
          onChange={event => setAbout(event.target.value)}
          placeholder={PLACEHOLDER}
          rows={12}
          value={about}
        />

        {about && (
          <Button
            label={profile?.about ? 'Update' : 'Ready to save?'}
            onClick={() => void saveProfile({ about }).then(onClose)}
            variant="submit"
          />
        )}
      </div>
    </Dialog>
  )
}

export default AboutEditor
