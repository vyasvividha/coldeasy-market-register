# ColdEasy Market Register

Password-protected market register for the ColdEasy sales team.

Settings to add in Vercel (Project → Settings → Environment Variables):

- APP_PASSWORD: the team password
- AUTH_SECRET: any long random text (keeps the login cookie unguessable)

Connect Upstash Redis (Project → Storage) so the pipeline is shared across the team.
