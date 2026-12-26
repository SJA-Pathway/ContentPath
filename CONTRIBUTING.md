# Contributing to ContentPath

Thanks for helping with ContentPath. This guide summarises the contribution flow described in the README.

## Pick a task

1. Look through `tasks.json` and the open issues for work that is ready to start.
2. Claim one task before you begin so that two people do not do the same work.
3. Keep the change limited to that task. Open a separate pull request for unrelated work.

## Set up the project

You need Node.js 20 or newer. There are no dependencies to install.

```bash
npm run build
npm test
```

Other useful commands:

```bash
npm run kb:validate
npm run style:lint
npm run generate:blog -- "Your topic"
```

## Make your change

- Create a branch named `feat/<task-id>-<short-description>` for task work.
- Follow the existing templates and style rules when you add or edit content.
- Never commit a real `.env` file or an API key. Use `.env.example` for placeholder values.
- Update the relevant documentation when behaviour, commands or file formats change.

## Before you open a pull request

Run the full verification step:

```bash
npm run verify
```

Then:

- mark the task as done in `tasks.json` if your change completes it;
- explain what changed and which task or issue it addresses; and
- include the verification output, or say clearly if a check could not be run.
