import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Modal, Text } from 'ui';

import { ArrowRightIcon } from '../components/Icons';
import { projects } from '../data/projects';
import './project-search.css';

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="10.5" cy="10.5" r="7.25" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

export function ProjectSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const firstResult = useRef<HTMLAnchorElement>(null);
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = projects.filter((project) => {
    const text = [
      project.title,
      project.id,
      project.author,
      project.category,
      ...project.tech,
    ]
      .join(' ')
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });

  function close() {
    setOpen(false);
    setQuery('');
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.code === 'KeyK' &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <>
      <Button
        className="project-search"
        size="sm"
        variant="ghost"
        aria-label="Поиск по проектам Ctrl K"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k"
        startIcon={<SearchIcon />}
        onClick={() => setOpen(true)}
      >
        Поиск по проектам <kbd aria-hidden="true">Ctrl K</kbd>
      </Button>
      <Modal
        className="search-modal"
        title="Поиск по проектам"
        open={open}
        onClose={close}
      >
        <Input
          type="search"
          aria-label="Название, автор или технология"
          placeholder="Проект, автор или стек"
          value={query}
          ref={input}
          leadingIcon={<SearchIcon />}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              // После закрытия диалога фокус возвращается на кнопку поиска.
              event.preventDefault();
              firstResult.current?.click();
            }
            if (event.key === 'ArrowDown' && matches.length) {
              event.preventDefault();
              firstResult.current?.focus();
            }
          }}
        />
        <div className="search-results" aria-live="polite">
          {matches.map((project, index) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              ref={index === 0 ? firstResult : undefined}
              onClick={close}
            >
              <span>
                <strong>{project.title}</strong>
                <Text as="span" tone="muted" size="sm">
                  {project.author}
                </Text>
              </span>
              <ArrowRightIcon />
            </Link>
          ))}
          {!matches.length && (
            <Text tone="secondary" size="sm">
              Проектов не найдено. Попробуйте другое название, имя или
              технологию.
            </Text>
          )}
        </div>
      </Modal>
    </>
  );
}
