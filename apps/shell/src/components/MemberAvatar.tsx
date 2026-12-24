export function MemberAvatar({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');
  return (
    <span aria-hidden="true" className="member-avatar">
      {initials}
    </span>
  );
}
