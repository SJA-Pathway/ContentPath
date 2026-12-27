# ContentPath FAQ

## What is ContentPath?

ContentPath is part of the SJA Pathway project. The repository holds a knowledge base in `kb`, library code in `lib`, site code in `site`, templates and tests.

## Where should I start?

Read the README, copy `.env.example` to your local environment file and fill in the values for your machine. Scripts for common tasks are in `package.json` and the `scripts` folder.

## Which folder should I edit?

Edit `kb` for knowledge base content, `templates` for templates, `site` for site pages and `lib` for shared code. Keep content changes and code changes in separate pull requests where you can.

## How do I check my change?

Run the test suite in `test` and any checks listed in the README. For content changes, preview the affected page and check links and headings.

## The site does not start. What should I check first?

Check that your environment file exists and matches `.env.example`, that dependencies are installed, and that the port you chose is free. Include the full startup error when you report the problem.

## What should I include in a bug report?

Include your operating system, Node version, the command you ran, the page or file affected, what you expected, what happened and any error output. Do not share secrets from your environment file.
