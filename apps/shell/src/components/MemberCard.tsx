import {
  Badge,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Heading,
  Stack,
  Text,
} from 'ui';

import { type Member } from '../data/members';

import { LinkButton } from './LinkButton';

export interface MemberCardProps {
  member: Member;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');
}

export function MemberCard({ member }: MemberCardProps) {
  return (
    <Card className="member-card" interactive padding="md">
      <CardHeader>
        <div aria-hidden="true" className="member-card__avatar">
          {getInitials(member.name)}
        </div>
        <Badge>{member.role}</Badge>
      </CardHeader>
      <CardBody>
        <Heading level={3} size="h3">
          {member.name}
        </Heading>
        <Text size="sm" tone="muted">
          {member.focus}
        </Text>
        <Stack direction="row" gap="sm" wrap>
          {member.skills.map((skill) => (
            <Badge key={skill} tone="accent">
              {skill}
            </Badge>
          ))}
        </Stack>
      </CardBody>
      <CardFooter>
        <LinkButton
          size="sm"
          to={`/members/${member.id}`}
          variant="secondary"
        >
          Профиль
        </LinkButton>
        <LinkButton size="sm" to={`/projects/${member.projectId}`} variant="ghost">
          Проект
        </LinkButton>
      </CardFooter>
    </Card>
  );
}
