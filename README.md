# pg999.github.io

Personal website of Pramud Gupta, built by GitHub Pages with Jekyll.

## Edit the content

All the text is in `_data/`. You don't need to touch the HTML or CSS.

| To change | Edit |
| --- | --- |
| Name, headline, introduction, email, LinkedIn, resume | `_data/profile.yml` |
| Selected work | `_data/projects.yml` |
| Jobs | `_data/experience.yml` |
| Skills | `_data/skills.yml` |
| Degrees and certifications | `_data/education.yml` |

Commit and push the change to `main`, and GitHub rebuilds the site. You can also edit
these files directly on github.com.

Keep the indentation as it is, using spaces rather than tabs. If a line of text contains
a colon followed by a space, put double quotes around it. If a file has a mistake, the
build fails and GitHub keeps the previous version of the site online.

## Update the resume

Put the new PDF in `pdf/`. If its file name is different, update `resume` in
`_data/profile.yml`.

## Preview on your computer

With Docker running, `./preview.sh start` opens the site at http://localhost:4000.
Refresh the page to see your edits, and run `./preview.sh stop` when you're done.
If you change `_config.yml`, stop and start the preview again.
