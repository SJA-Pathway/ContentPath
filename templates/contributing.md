# Contributing to {{project_name}}

{{project_intro}}

Thanks for your interest in contributing to {{project_name}}. This guide explains how to set the project up, make a change, and get it reviewed.

By contributing, you agree to follow our [Code of Conduct]({{code_of_conduct_url}}).

## Getting started

You will need {{prerequisites}}.

```bash
git clone {{repository_url}}
cd {{project_name}}
{{install_command}}
```

If setup fails on a clean checkout, open an issue with your environment details and the full error output before starting your change.

## Finding something to work on

- Browse the [issue tracker]({{issues_url}}) for open tasks.
- Look for issues labelled `good first issue` if this is your first contribution.
- Comment on the issue to claim it, with a short note on how you plan to approach it.
- If you claimed an issue and cannot finish it, comment again so somebody else can pick it up.

## Making a change

1. Create a branch from `{{default_branch}}`, named for the change, for example `feat/short-description` or `fix/short-description`.
2. Make the smallest complete change that solves the issue. Keep unrelated cleanups for a separate pull request.
3. Match the style of the code around yours, and follow the project style guide if there is one.
4. Add or update tests for any behaviour change.

## Running the tests

```bash
{{test_command}}
```

Run the full suite before pushing, and again after resolving review comments. Paste the real results into your pull request, including failures. If you cannot run the tests, say so plainly and explain why.

## Commit messages

{{commit_convention}}

## Opening a pull request

- Open the pull request against `{{default_branch}}`.
- Link the issue it closes, for example `Closes #123`.
- Describe what changed, why, and how you verified it.
- Note anything you did not test or deliberately left out.
- Never include secrets, tokens, private data or screenshots containing them.

## Review process

{{review_process}}

Respond to review comments by pushing new commits to the same branch. Do not open a second pull request for the same change.

## Reporting bugs

Open an issue with:

- What you expected to happen, and what happened instead.
- Steps to reproduce, using fictional data only.
- Your environment: operating system, runtime version and project version.
- The full error output, with any secrets removed.

## Suggesting features

Open an issue describing the problem first, then your proposed solution. A clear problem statement helps maintainers judge whether the feature fits {{project_name}}.

## Questions

{{support_channel}}
