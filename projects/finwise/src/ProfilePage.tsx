import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Button, Card, Heading, Input, Stack, Text } from 'ui';

import { fieldText } from './finance';

import type { FinWiseContext } from './App';

export function ProfilePage() {
  const {
    data: { profile },
    update,
  } = useOutletContext<FinWiseContext>();
  const [saved, setSaved] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    update((current) => ({
      ...current,
      profile: {
        username: fieldText(fields, 'username'),
        firstName: fieldText(fields, 'firstName'),
        lastName: fieldText(fields, 'lastName'),
        email: fieldText(fields, 'email'),
      },
    }));
    setSaved(true);
  }

  return (
    <>
      <header className="finwise__header">
        <Heading level={1} size="h2">
          Профиль
        </Heading>
      </header>
      <Card>
        <form onChange={() => setSaved(false)} onSubmit={save}>
          <Stack>
            <Text size="sm" tone="muted">
              Профиль хранится в этом браузере. Для работы достаточно заполнить
              нужные поля.
            </Text>
            <div className="finwise-form__grid">
              <Input
                autoComplete="nickname"
                defaultValue={profile.username}
                label="Никнейм"
                maxLength={100}
                name="username"
              />
              <Input
                autoComplete="given-name"
                defaultValue={profile.firstName}
                label="Имя"
                maxLength={100}
                name="firstName"
              />
              <Input
                autoComplete="family-name"
                defaultValue={profile.lastName}
                label="Фамилия"
                maxLength={100}
                name="lastName"
              />
              <Input
                autoComplete="email"
                defaultValue={profile.email}
                label="Электронная почта"
                maxLength={254}
                name="email"
                type="email"
              />
            </div>
            <div className="finwise-form__actions">
              <Button type="submit">Сохранить профиль</Button>
            </div>
            {saved && (
              <Text role="status" size="sm">
                Профиль обновлён.
              </Text>
            )}
          </Stack>
        </form>
      </Card>
    </>
  );
}
