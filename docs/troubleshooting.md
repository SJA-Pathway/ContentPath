# Troubleshooting

This guide covers common setup, content generation, build, and test problems in ContentPath.

## Before you start

1. Confirm that Node.js and npm are available with `node --version` and `npm --version`.
2. Install dependencies from the repository root.
3. Copy `.env.example` to your local environment file and fill in only the values needed for local work.
4. Run commands from the repository root so `kb`, `site`, `templates`, and data paths resolve as expected.

## Dependencies do not install

- Check the Node.js version expected by `package.json`.
- Remove a partially created `node_modules` directory and install again.
- Confirm that your network can reach the npm registry.
- If the lock file changes unexpectedly, check whether your npm version differs from the project version.

## Content is missing from the generated site

- Confirm that the source file is in the expected `kb` or content directory.
- Check front matter for required fields, spelling, and valid dates.
- Look for draft or unpublished flags that exclude the page from the build.
- Rebuild the site and check the generated output path for the page slug.

## A page has the wrong layout or metadata

- Compare the page front matter with a working page that uses the same template.
- Check template names and paths for case sensitivity, especially on Linux.
- Clear generated output and rebuild if old metadata may be cached.

## Links or assets are broken

- Check relative paths from the generated page, not only from the source file.
- Confirm that images and other assets are in a directory copied to the site output.
- Use the exact file name case in links and asset paths.

## Tests fail

- Run the single failing test first to get a shorter error.
- Run tests from a clean checkout to see whether the failure exists without your changes.
- Check whether fixtures in `test` need updating, and update them only when the behaviour change is intentional.
- Note your operating system and Node.js version, as path handling can differ.

## Reporting a problem

Open an issue with your operating system, Node.js version, the command you ran, the full error output, and a small example that reproduces the problem. Remove API keys and other secrets from logs and configuration before posting.
