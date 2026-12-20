import { EmptyState } from '../components/EmptyState';
import { MemberCard } from '../components/MemberCard';
import { PageHeader } from '../components/PageHeader';
import { members } from '../data/members';

export default function MembersPage() {
  return (
    <div className="page">
      <PageHeader
        description="Четыре разработчика, которые спроектировали и собрали платформу, а затем встроили в неё собственные проекты."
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
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
