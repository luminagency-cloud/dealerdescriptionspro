'use client'

import packageJson from '../package.json'

export default function VersionDisplay() {
  return (
    <div className="fixed bottom-2 left-2 text-xs select-none z-50 pointer-events-none" style={{ color: 'rgba(156, 163, 175, 0.6)' }}>
      v{packageJson.version}
    </div>
  )
}
