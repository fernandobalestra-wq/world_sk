create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Skatista',
  avatar_url text,
  city text,
  stance text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skate_spots (
  id text primary key,
  name text not null,
  kind text not null,
  area text not null,
  address text not null,
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  reviews integer not null default 0 check (reviews >= 0),
  distance text not null default '',
  surface text not null default '',
  extra text not null default '',
  image_url text,
  categories text[] not null default '{}',
  map_x numeric(5,2) not null default 50,
  map_y integer not null default 0,
  trending boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.posts (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_avatar_url text,
  is_online boolean not null default false,
  posted_at timestamptz not null default now(),
  media_url text not null,
  aspect_ratio numeric(6,4) not null default 1 check (aspect_ratio > 0),
  is_video boolean not null default false,
  spot_id text references public.skate_spots(id) on delete set null,
  spot_label text not null,
  spot_icon text not null default 'pin' check (spot_icon in ('pin','compass')),
  trick text,
  badge text,
  tags text[] not null default '{}',
  warning text,
  body text not null default '',
  following boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.post_likes (
  post_id text not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id text not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table public.spot_favorites (
  spot_id text not null references public.skate_spots(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (spot_id, user_id)
);
create table public.user_follows (
  followed_id uuid not null references auth.users(id) on delete cascade,
  follower_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (followed_id, follower_id),
  check (followed_id <> follower_id)
);

create index posts_created_at_idx on public.posts(created_at desc);
create index post_comments_post_created_idx on public.post_comments(post_id, created_at);
create index user_follows_follower_idx on public.user_follows(follower_id);

alter table public.profiles enable row level security;
alter table public.skate_spots enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.spot_favorites enable row level security;
alter table public.user_follows enable row level security;

grant select on public.skate_spots, public.posts to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.post_likes, public.post_comments, public.spot_favorites, public.user_follows to authenticated;
grant select, insert, update, delete on public.posts to authenticated;

create policy "Spots are public" on public.skate_spots for select to anon, authenticated using (true);
create policy "Posts are public" on public.posts for select to anon, authenticated using (true);
create policy "Users create their own posts" on public.posts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own posts" on public.posts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own posts" on public.posts for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Profiles are public" on public.profiles for select to authenticated using (true);
create policy "Users create their own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users read likes" on public.post_likes for select to authenticated using (true);
create policy "Users like as themselves" on public.post_likes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users unlike as themselves" on public.post_likes for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Comments are public" on public.post_comments for select to authenticated using (true);
create policy "Users write their own comments" on public.post_comments for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete their own comments" on public.post_comments for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Users read their own favorites" on public.spot_favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users manage their own favorites" on public.spot_favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users remove their own favorites" on public.spot_favorites for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Users read follows" on public.user_follows for select to authenticated using ((select auth.uid()) = follower_id or (select auth.uid()) = followed_id);
create policy "Users follow as themselves" on public.user_follows for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy "Users unfollow as themselves" on public.user_follows for delete to authenticated using ((select auth.uid()) = follower_id);

create function public.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), 'Skatista'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user_profile() from public, anon, authenticated;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.handle_new_user_profile();

insert into public.skate_spots(id,name,kind,area,address,rating,reviews,distance,surface,extra,image_url,categories,map_x,map_y,trending) values
('pista-do-o','Pista do Ó','Bowl & Street','Freguesia do Ó','Av. Inajar de Souza • Freguesia do Ó, SP',4.9,512,'1.2 km','Concreto liso','Iluminada','https://assets.genvibe.app/figma/a15536792cae710f26f6683eed0ed7db71462634faf476da1d0cc96908d70816.jpg',array['Bowl','Street'],48,230,false),
('praca-roosevelt','Praça Roosevelt','Street & Ledges','Centro','Praça Franklin Roosevelt • Consolação, SP',4.8,340,'3.8 km','Granito polido','Movimentada','https://assets.genvibe.app/figma/43e821aa564c332c758a5f9c84864e10ff9d381b574358a7effb4a08e1158dd6.jpg',array['Street','Plaza'],77,150,true),
('chacara-jockey','Chácara Jockey','Bowl & Plaza','Butantã','Av. Waldemar Ferreira • Butantã, SP',4.7,198,'5.4 km','Concreto','Iluminada','https://assets.genvibe.app/figma/9ece665f7450d34bdafd618dc342fef66133a912b10606ac9626f32337f815ba.jpg',array['Bowl','Plaza'],20,175,true);

insert into public.posts(id,author_name,author_avatar_url,is_online,posted_at,media_url,aspect_ratio,is_video,spot_id,spot_label,spot_icon,trick,body,following) values
('p1','Thiago "Drop" Luz','https://assets.genvibe.app/figma/a59a828629c8bf36a06d22091d8e5ed303a8e6c517be2c1ab5d3bafd9a4d7f95.jpg',true,now()-interval '18 minutes','https://assets.genvibe.app/figma/ba5780e958f7aa8a7f76bb59b6589f2cc041d3b93d72e5d5b513bf5f3eb107c8.jpg',0.7991,true,'pista-do-o','Pista do Chuvisco','pin','Kickflip','O piso tá um espelho hoje à noite! Segunda tentativa do kickflip descendo o gap de quatro degraus encaixada. Somente agradece o rolê. 🛹⚡',false),
('p2','Marina "SkateHub"','https://assets.genvibe.app/figma/e1b1a2c1b139c7807f5c692002480b073c0de52852907eb51b9c4f293ac71611.jpg',false,now()-interval '1 hour','https://assets.genvibe.app/figma/5cfd040d8ab40c7f8ab7255430586a84d0900ee2d5da394e1dbe07d566e8fffc.jpg',1.5982,false,'praca-roosevelt','Corrimão da Paulista (Ibirapuera Park Sul)','compass',null,'Acabou de liberar! Corrimão redondo em descida suave de 6 degraus com saída limpa pro asfalto. Ninguém embaçou até agora, pico perfeito pra sessão noturna.',true);
update public.posts set badge='Descoberta', tags=array['Corrimão Redondo','Mármore Liso'], warning='Sem Guarda' where id='p2';
