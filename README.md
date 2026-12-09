# Crochea

Crochea is a React and Vite storefront with Supabase for catalog data, accounts, saved designs, and AI image generation.

## Local development

Use Node.js 24 and run `npm ci`. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. Run `npm run dev` for development or `npm run build` followed by `npm run preview` to check the production build.

## Deploy to Vercel

1. Import the Git repository in Vercel and select the directory containing `package.json` as the Root Directory. The repository sets the Vite preset, Node.js 24, `npm run build`, and the `dist` output directory. It also enables direct links and refreshes on client routes such as `/product/<id>` and `/ar/<id>`. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
2. In **Settings → Environment Variables**, add the following values for Production. Add both variables to Preview if you use preview deployments. Both are included in the browser build, so keep service-role keys and Cloudflare credentials in Supabase.

   | Variable | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | Project URL, for example `https://your-project-ref.supabase.co` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable API key from the same Supabase project |

3. Deploy, then set **Authentication → URL Configuration → Site URL** in Supabase to the final HTTPS production URL. Signup confirmation uses this URL as its destination. [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
4. On the deployed site, open a product link directly and refresh it, load an AR model, confirm a new signup, and generate and reopen an image in AI chat.

### Supabase backend

If the target Supabase project already has the schema, storage, and function below, reuse that project. For a new backend, link the hosted project and apply the repository migrations using the bundled Supabase CLI.

```sh
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push --remote
```

Create the private `chat-images` bucket with an 8 MiB limit and allow `image/jpeg` and `image/png`. The existing [storage setup script](supabase/setup-chat-storage.mjs) can configure and verify it using server credentials in the local shell.

Set `CLOUDFARE_ACCOUNT_ID` and `WORKERS_TOKEN` in the Supabase Edge Function secrets dashboard, then deploy the function. [Supabase function deployment](https://supabase.com/docs/guides/functions/deploy)

```sh
npx supabase functions deploy generate_image
```
