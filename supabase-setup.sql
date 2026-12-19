-- Выполните этот код один раз: Supabase → SQL Editor → New query → Run.
-- Таблица для отзывов
create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text    not null check (char_length(name) between 1 and 60),
  project     text    not null default '' check (char_length(project) <= 60),
  stars       int     not null default 5 check (stars between 1 and 5),
  text        text    not null check (char_length(text) between 10 and 600),
  approved    boolean not null default false
);

alter table public.reviews enable row level security;

-- Все посетители могут ЧИТАТЬ только одобренные отзывы
create policy "read approved reviews" on public.reviews
  for select to anon using (approved = true);

-- Все посетители могут ДОБАВЛЯТЬ отзывы.
-- Режим «сначала проверка» (AUTO_PUBLISH = false в script.js): новый отзыв всегда approved = false
create policy "add review" on public.reviews
  for insert to anon with check (approved = false);

-- Режим «сразу публиковать» (AUTO_PUBLISH = true): удалите политику выше и создайте эту
--   drop policy "add review" on public.reviews;
--   create policy "add review" on public.reviews for insert to anon with check (true);

-- Как одобрить отзыв: Table Editor → reviews → поставьте галочку в колонке approved.
