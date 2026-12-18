const tones = ['teal', 'violet', 'amber', 'green', 'red']
export function Initials({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
  return (
    <span aria-hidden="true" className={'initials ' + tones[name.charCodeAt(0) % tones.length]}>
      {initials}
    </span>
  )
}
