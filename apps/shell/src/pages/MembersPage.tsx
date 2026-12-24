import { EmptyState } from '../components/EmptyState';
import { MemberCard } from '../components/MemberCard';
import { PageHeader } from '../components/PageHeader';
import { members } from '../data/members';

export default function MembersPage() {
  return (
    <div className="page">
      <PageHeader
        description="Познакомьтесь с разработчиками, их вкладом в платформу и личными проектами."
        eyebrow="Команда"
        title="Участники"
      />

      {members.length === 0 ? (
        <EmptyState
          description="Как только участники будут добавлены, здесь появятся их карточки."
          title="Пока никого нет"
        />
      ) : (
        <div className="member-grid">
          {members.map((member) => (
            <MemberCard level={2} key={member.id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
