# Supabase

Project: `skate-world` (`kytcabrireptwdnhbaqr`), region `sa-east-1`.

The initial database migration creates profiles, skate spots, community posts, likes, comments, favorites, and follows, with row-level security enabled. The app uses the Supabase publishable key from Expo public environment variables; never add a secret or service-role key to the mobile app.

Anonymous sign-in is used so people can try the app without an account. In the Supabase dashboard, enable **Authentication → Sign In / Providers → Anonymous Sign-Ins**. Anonymous users' local identity is tied to this device installation until the app adds account linking.

Copy `.env.example` to `.env` and set the project URL and publishable key before running the app.
