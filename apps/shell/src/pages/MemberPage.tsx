import { useParams } from 'react-router-dom';
import { Badge, Card, Heading, Stack, Text } from 'ui';

import { EmptyState } from '../components/EmptyState';
import { ArrowUpRightIcon } from '../components/Icons';
import { LinkButton } from '../components/LinkButton';
import { MemberAvatar } from '../components/MemberAvatar';
import { ProjectCard } from '../components/ProjectCard';
import { getMemberById } from '../data/members';
import { getProjectById } from '../data/projects';
import './details.css';

export default function MemberPage() {
  const { memberId } = useParams();
  const member = getMemberById(memberId);

  if (!member) {
    return (
      <div className="page">
        <EmptyState
          level={1}
          action={<LinkButton to="/members">К списку участников</LinkButton>}
          description="Возможно, ссылка устарела или участник ещё не добавлен."
          title="Участник не найден"
        />
      </div>
    );
  }

  const project = getProjectById(member.projectId);

  return (
    <div className="page">
      <header className="profile-intro">
        <MemberAvatar name={member.name} />
        <div>
          <Text size="sm" tone="accent" weight="semibold">
            {member.role}
          </Text>
          <Heading level={1} size="h1">
            {member.name}
          </Heading>
          <Text tone="secondary">{member.bio}</Text>
        </div>
      </header>
      <div className="detail-grid">
        <section className="detail-section">
          <Heading level={2}>Вклад в платформу</Heading>
          <Card className="profile-info">
            <Text tone="secondary">{member.focus}</Text>
            <Heading level={3} size="h3">
              Навыки
            </Heading>
            <Stack direction="row" gap="sm" wrap>
              {member.skills.map((skill) => (
                <Badge key={skill} tone="accent">
                  {skill}
                </Badge>
              ))}
            </Stack>
            <Heading level={3} size="h3">
              Технологии
            </Heading>
            <Stack direction="row" gap="sm" wrap>
              {member.stack.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </Stack>
            {member.links.length > 0 && (
              <Stack direction="row" gap="md" wrap className="profile-links">
                {member.links.map((link) => (
                  <a
                    className="text-link"
                    href={link.href}
                    key={link.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {link.label} <ArrowUpRightIcon width={16} height={16} />
                  </a>
                ))}
              </Stack>
            )}
          </Card>
        </section>
        {project && (
          <section className="detail-section">
            <Heading level={2}>Проект участника</Heading>
            <ProjectCard project={project} />
          </section>
        )}
      </div>
    </div>
  );
}
