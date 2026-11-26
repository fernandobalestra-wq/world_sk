# Skate World

Aplicativo Expo/React Native conectado ao Supabase para carregar pistas e publicações, salvar curtidas e favoritos e manter as tabelas do projeto versionadas em migrações.

## Configuração

1. Instale as dependências com `yarn install`.
2. Copie `.env.example` para `.env` e preencha a URL do projeto e a chave **publishable** do Supabase. A pasta enviada já inclui os valores do projeto criado para este app.
3. No painel do Supabase, abra **Authentication → Sign In / Providers** e habilite **Anonymous Sign-Ins**. O app usa uma identidade anônima por instalação para gravar curtidas e favoritos com RLS. Essa identidade não pode ser recuperada em outro dispositivo até que o app ofereça vinculação de conta.
4. Inicie o Expo com `yarn dev`.

As tabelas e dados iniciais estão em `supabase/migrations`. O banco do projeto Supabase já recebeu essas migrações. A chave publishable pode aparecer no app; nunca use uma `secret` ou `service_role` no aplicativo.

Se o Supabase estiver indisponível, Explorar e Feed continuam exibindo dados locais de demonstração.
