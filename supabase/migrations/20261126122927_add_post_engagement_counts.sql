alter table public.posts
  add column likes_count integer not null default 0 check (likes_count >= 0),
  add column comments_count integer not null default 0 check (comments_count >= 0);
update public.posts set likes_count=148, comments_count=24 where id='p1';
update public.posts set likes_count=92, comments_count=11 where id='p2';
