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
import { MemberAvatar } from './MemberAvatar';

export interface MemberCardProps {
  member: Member;
  level?: 2 | 3;
}

export function MemberCard({ member, level = 3 }: MemberCardProps) {
  return (
    <Card className="member-card" interactive padding="md">
      <CardHeader>
        <MemberAvatar name={member.name} />
        <Badge>{member.role}</Badge>
      </CardHeader>
      <CardBody>
        <Heading level={level} size="h3">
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
          aria-label={`Профиль · ${member.name}`}
          size="sm"
          to={`/members/${member.id}`}
          variant="secondary"
        >
          Профиль
        </LinkButton>
        <LinkButton
          size="sm"
          aria-label={`Проект · ${member.name}`}
          to={`/projects/${member.projectId}`}
          variant="ghost"
        >
          Проект
        </LinkButton>
      </CardFooter>
    </Card>
  );
}
