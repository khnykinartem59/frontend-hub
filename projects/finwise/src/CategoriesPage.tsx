import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Badge, Button, Card, Checkbox, Heading, Input, Text } from 'ui';

import { fieldText, type Category } from './finance';
import { ConfirmDialog, EditDialog } from './FinWiseDialogs';
import { changeCategory, removeCategory } from './workspace';

import type { FinWiseContext } from './App';

type CategoryDialog =
  | { action: 'edit'; category?: Category }
  | { action: 'delete'; category: Category };

export function CategoriesPage() {
  const { data, update } = useOutletContext<FinWiseContext>();
  const [dialog, setDialog] = useState<CategoryDialog | null>(null);
  const categories = [...data.categories].sort((a, b) =>
    a.name.localeCompare(b.name, 'ru'),
  );
  const selected = dialog?.category;

  function save(fields: FormData) {
    const name = fieldText(fields, 'name');
    const color = fieldText(fields, 'color');
    if (!name || !/^#[\da-f]{6}$/i.test(color))
      return 'Укажите название и цвет категории.';

    const item = {
      id: selected?.id ?? crypto.randomUUID(),
      name,
      color,
      active: fields.has('active'),
    };
    return update((current) =>
      changeCategory(current, item, Boolean(selected)),
    );
  }

  return (
    <>
      <header className="finwise__header">
        <Heading level={1} size="h2">
          Категории
        </Heading>
        <Button onClick={() => setDialog({ action: 'edit' })}>
          Добавить категорию
        </Button>
      </header>
      {categories.length === 0 ? (
        <Card>
          <Text tone="muted">
            Категорий пока нет. Операции можно сохранять без категории.
          </Text>
        </Card>
      ) : (
        <ul className="finwise__record-list">
          {categories.map((category) => (
            <li key={category.id}>
              <Card>
                <div className="finwise__record-heading">
                  <div className="finwise__category-name">
                    <span
                      aria-hidden="true"
                      className="finwise__dot"
                      style={{ backgroundColor: category.color }}
                    />
                    <Heading level={2} size="h3">
                      {category.name}
                    </Heading>
                  </div>
                  <Badge>{category.active ? 'Активна' : 'Скрыта'}</Badge>
                </div>
                <div className="finwise__row-actions">
                  <Button
                    onClick={() => setDialog({ action: 'edit', category })}
                    size="sm"
                    variant="ghost"
                  >
                    Изменить
                  </Button>
                  <Button
                    onClick={() => setDialog({ action: 'delete', category })}
                    size="sm"
                    variant="ghost"
                  >
                    Удалить
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {dialog?.action === 'edit' && (
        <EditDialog
          onClose={() => setDialog(null)}
          onSave={save}
          title={selected ? 'Редактировать категорию' : 'Новая категория'}
        >
          <Input
            defaultValue={selected?.name}
            label="Название"
            maxLength={100}
            name="name"
            required
          />
          <Input
            defaultValue={selected?.color ?? '#b6ff3b'}
            label="Цвет"
            name="color"
            type="color"
          />
          <Checkbox
            defaultChecked={selected?.active ?? true}
            label="Активная категория"
            name="active"
          />
        </EditDialog>
      )}
      {dialog?.action === 'delete' && (
        <ConfirmDialog
          confirmLabel="Удалить категорию"
          danger
          description="Связанные операции останутся в истории без категории."
          onClose={() => setDialog(null)}
          onConfirm={() =>
            update((current) => removeCategory(current, dialog.category.id))
          }
          title={`Удалить категорию «${dialog.category.name}»?`}
        />
      )}
    </>
  );
}
