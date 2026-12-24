-- Cada «casa» es un código que comparten los aparatos de un jugador. Del código solo se guarda su huella.
create table if not exists casas (h text primary key, creada integer not null);
create table if not exists partidas (casa text not null, id text not null, rev integer not null, n text not null, dia integer not null, etapa integer not null, v real not null, t integer not null, borrada integer not null default 0, datos text not null, primary key (casa, id));
