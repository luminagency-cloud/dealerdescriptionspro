'use client'

import { version } from '../package.json'

export default function VersionDisplay() {
  return (
    <div className="fixed bottom-2 left-2 text-xs text-gray-400 select-none z-10">
      v{version}
    </div>
  )
}
