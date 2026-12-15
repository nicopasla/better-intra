# Changelog

## [Unreleased]

## [1.13.0] - 2026-12-15

### Features 🎉

- feat(clusters): use the user-check friend badge ([1c5feb0](https://github.com/nicopasla/better-intra/commit/1c5feb0))
- feat(projects): pin the summary and stack the page on small screens ([6868fb4](https://github.com/nicopasla/better-intra/commit/6868fb4))
- feat(students): move the search and filters into the dialog header ([b439d55](https://github.com/nicopasla/better-intra/commit/b439d55))
- feat(profile): restrict thursday roulette to the belgium campus ([618991f](https://github.com/nicopasla/better-intra/commit/618991f))
- feat(projects): show xp and prerequisites in the holy graph popup ([c004500](https://github.com/nicopasla/better-intra/commit/c004500))
- feat(clusters): enlarge the totals seat counter ([ba73a21](https://github.com/nicopasla/better-intra/commit/ba73a21))
- feat(clusters): remove the campus switcher and restrict maps to the own campus ([8951d1f](https://github.com/nicopasla/better-intra/commit/8951d1f))
- feat(profile): restyle the correction points page ([0cc4a90](https://github.com/nicopasla/better-intra/commit/0cc4a90))
- feat(shop): restyle the shop items, sidebar and buy dialog ([4361e21](https://github.com/nicopasla/better-intra/commit/4361e21))
- feat(chrome): widen the search and settle the navbar chips ([6144cd8](https://github.com/nicopasla/better-intra/commit/6144cd8))
- feat(projects): show the status dots on open teams only ([8c868bc](https://github.com/nicopasla/better-intra/commit/8c868bc))
- feat(projects): badge the evaluation grade and its flag ([698b01f](https://github.com/nicopasla/better-intra/commit/698b01f))
- feat(chrome): restyle the user menu and its dropdown ([a54af14](https://github.com/nicopasla/better-intra/commit/a54af14))
- feat(events): style the event dialog ([3a158e6](https://github.com/nicopasla/better-intra/commit/3a158e6))
- feat(events): restyle the event feedback cards ([05d0c95](https://github.com/nicopasla/better-intra/commit/05d0c95))
- feat(events): style the event marks page ([6fcc536](https://github.com/nicopasla/better-intra/commit/6fcc536))
- feat(events): style the feedback form and its ratings ([b9ca939](https://github.com/nicopasla/better-intra/commit/b9ca939))

### Bug fixes 🐛

- fix(settings): verify the storage cache patch and allow resetting ([014722c](https://github.com/nicopasla/better-intra/commit/014722c))
- fix(project-page): show moulinette chips for cancelled evaluations ([ace5982](https://github.com/nicopasla/better-intra/commit/ace5982))
- fix(events): count explicit 0 ratings and refresh the total badge ([4f008b4](https://github.com/nicopasla/better-intra/commit/4f008b4))
- fix(profile): prune stale profile caches ([4aaa2fa](https://github.com/nicopasla/better-intra/commit/4aaa2fa))
- fix(profile): ignore a corrupt outstanding-projects cache ([efd3bd1](https://github.com/nicopasla/better-intra/commit/efd3bd1))
- fix(test): exclude the worker suite from the root run ([47664f4](https://github.com/nicopasla/better-intra/commit/47664f4))
- fix(projects): keep the holy graph selects visible on hover ([d67fe56](https://github.com/nicopasla/better-intra/commit/d67fe56))
- fix(chrome): stop the search bar from stealing focus ([5a5847c](https://github.com/nicopasla/better-intra/commit/5a5847c))
- fix(chrome): centre the navbar action chips ([dff8495](https://github.com/nicopasla/better-intra/commit/dff8495))
- fix(projects): hide the beta chip under a dialog ([e2104b5](https://github.com/nicopasla/better-intra/commit/e2104b5))
- fix(projects): keep the restyle alive across turbolinks ([5ddfb7f](https://github.com/nicopasla/better-intra/commit/5ddfb7f))

### Maintenance 🧹

- chore: update subproject commits for better-intra-pwa and better-intra-worker ([137486f](https://github.com/nicopasla/better-intra/commit/137486f))
- chore: update dependencies to latest versions ([75fee46](https://github.com/nicopasla/better-intra/commit/75fee46))
- chore: update worker submodule reference ([70110d1](https://github.com/nicopasla/better-intra/commit/70110d1))

### Other Changes 🔄

- docs(theme): note the shadow sheet cascade order and unlayered split ([98087a9](https://github.com/nicopasla/better-intra/commit/98087a9))
- test(settings): cover the config read cache ([420ff92](https://github.com/nicopasla/better-intra/commit/420ff92))
- test(campus): match batched config reads in the cache test ([ad6ec06](https://github.com/nicopasla/better-intra/commit/ad6ec06))
- perf(profile): inject the profile card styles once ([e75bcee](https://github.com/nicopasla/better-intra/commit/e75bcee))
- perf(settings): cache config reads in memory ([b5c6da7](https://github.com/nicopasla/better-intra/commit/b5c6da7))
- perf(theme): share one constructed stylesheet across shadow roots ([cc660bb](https://github.com/nicopasla/better-intra/commit/cc660bb))
- perf(popup): ship a popup-only stylesheet ([7f84dc7](https://github.com/nicopasla/better-intra/commit/7f84dc7))
- perf(account): load the username dictionaries on demand ([e2a8867](https://github.com/nicopasla/better-intra/commit/e2a8867))
- perf(theme): load the schedule module on demand ([22eadab](https://github.com/nicopasla/better-intra/commit/22eadab))
- perf(tooltip): load the tooltip stack on demand ([13d57b2](https://github.com/nicopasla/better-intra/commit/13d57b2))
- perf(theme): load the profile theme sheets per host ([1e849d0](https://github.com/nicopasla/better-intra/commit/1e849d0))
- perf(theme): fetch the shared shadow stylesheet once ([ee739d2](https://github.com/nicopasla/better-intra/commit/ee739d2))
- refactor(logtime): drop the unused tracker card renderer ([69b568c](https://github.com/nicopasla/better-intra/commit/69b568c))
- build: drop the unused activeTab permission ([6ee1b0d](https://github.com/nicopasla/better-intra/commit/6ee1b0d))
- refactor(hub): type the settings panel controls ([2e445fe](https://github.com/nicopasla/better-intra/commit/2e445fe))
- refactor(account): type the sync button state ([dbce489](https://github.com/nicopasla/better-intra/commit/dbce489))
- refactor: resolve the projects restyle gate once ([91b9030](https://github.com/nicopasla/better-intra/commit/91b9030))
- refactor: single-source the host checks and storage keys ([240429f](https://github.com/nicopasla/better-intra/commit/240429f))
- build: minify the production bundles ([0c6b2a2](https://github.com/nicopasla/better-intra/commit/0c6b2a2))
- perf: init independent features in parallel ([c5688ab](https://github.com/nicopasla/better-intra/commit/c5688ab))
- perf: keep heavy modules out of the boot entry ([dc067f0](https://github.com/nicopasla/better-intra/commit/dc067f0))
- perf(friends): batch the widget settings reads ([9c4ffea](https://github.com/nicopasla/better-intra/commit/9c4ffea))
- perf(settings): batch the cloud settings collection ([f40748b](https://github.com/nicopasla/better-intra/commit/f40748b))
- perf(profile): batch the settings modal storage reads ([d256c0c](https://github.com/nicopasla/better-intra/commit/d256c0c))
- perf: init local UI before the cloud merge ([5180e18](https://github.com/nicopasla/better-intra/commit/5180e18))
- ci: run typecheck, tests and build on PRs ([562e344](https://github.com/nicopasla/better-intra/commit/562e344))
- style(correction-points): let log entries inherit the page font size ([c7c9048](https://github.com/nicopasla/better-intra/commit/c7c9048))
- style(projects): keep the sidebar icon readable on hover ([539209a](https://github.com/nicopasla/better-intra/commit/539209a))
- style(projects): let correction comments inherit their typography ([70e9f76](https://github.com/nicopasla/better-intra/commit/70e9f76))
- style(clusters): recolour the active seat and wifi chips ([2edea98](https://github.com/nicopasla/better-intra/commit/2edea98))
- style(projects): drop the padding on the feedback button ([d7c87c8](https://github.com/nicopasla/better-intra/commit/d7c87c8))
- style(projects): enlarge the input groups ([21225a2](https://github.com/nicopasla/better-intra/commit/21225a2))
- refactor(chrome): share the intranet chrome across pages ([eedef0a](https://github.com/nicopasla/better-intra/commit/eedef0a))
- style(projects): enlarge the summary action labels ([9726637](https://github.com/nicopasla/better-intra/commit/9726637))
- refactor(projects): use the shared tooltip system ([738700c](https://github.com/nicopasla/better-intra/commit/738700c))

## [1.12.1] - 2026-12-02

### Bug fixes 🐛

- fix(styles): restore the daisyUI components ([9719605](https://github.com/nicopasla/better-intra/commit/9719605))
- fix(updates): remove version 1.12.0 from updates list ([43bb7a7](https://github.com/nicopasla/better-intra/commit/43bb7a7))

## [1.12.0] - 2026-12-02

### Features 🎉

- feat(projects): let beta users restore the original page ([64dff5e](https://github.com/nicopasla/better-intra/commit/64dff5e))
- feat(projects): gate the restyle behind a beta flag ([692b1c0](https://github.com/nicopasla/better-intra/commit/692b1c0))
- feat(projects): group the moulinette failures ([3c67543](https://github.com/nicopasla/better-intra/commit/3c67543))
- feat(projects): format the moulinette results ([2092a44](https://github.com/nicopasla/better-intra/commit/2092a44))
- feat(projects): add comment copy and card tooltips ([42b0370](https://github.com/nicopasla/better-intra/commit/42b0370))
- feat(projects): copy comments and unclip team tooltips ([a08ec3a](https://github.com/nicopasla/better-intra/commit/a08ec3a))
- feat(projects): polish the corrector cards and tooltips ([d326ba0](https://github.com/nicopasla/better-intra/commit/d326ba0))
- feat(projects): show the correctors in the team header ([b0adcb8](https://github.com/nicopasla/better-intra/commit/b0adcb8))
- feat(projects): card the team members and widen the git field ([0ef5712](https://github.com/nicopasla/better-intra/commit/0ef5712))
- feat(projects): style the teams and the graph popup ([3cf77c4](https://github.com/nicopasla/better-intra/commit/3cf77c4))
- feat(projects): turn keywords and skills into chips ([9b20d56](https://github.com/nicopasla/better-intra/commit/9b20d56))
- feat(projects): style the registration statistics ([b7a36e7](https://github.com/nicopasla/better-intra/commit/b7a36e7))
- feat(projects): pin the top bar and collapse the charts ([d073313](https://github.com/nicopasla/better-intra/commit/d073313))
- feat(projects): enlarge the sidebar and drop the help link ([0de2be8](https://github.com/nicopasla/better-intra/commit/0de2be8))
- feat(graph): remember the zoom preference ([8fe8eb5](https://github.com/nicopasla/better-intra/commit/8fe8eb5))
- feat(projects): restyle the list and feedback pages ([f1c6560](https://github.com/nicopasla/better-intra/commit/f1c6560))
- feat(projects): restyle the project page summary and files ([fad18c0](https://github.com/nicopasla/better-intra/commit/fad18c0))
- feat(projects): remove the experimental project page redesign ([d39724a](https://github.com/nicopasla/better-intra/commit/d39724a))
- feat(events): enlarge the calendar date column ([1f3c5f4](https://github.com/nicopasla/better-intra/commit/1f3c5f4))
- feat(logtime): remove the carousel calendar view ([07206fe](https://github.com/nicopasla/better-intra/commit/07206fe))
- feat(students): drop the pisciners tab ([4ccd2c9](https://github.com/nicopasla/better-intra/commit/4ccd2c9))
- feat(clusters): add a friends filter to the active tab ([939360c](https://github.com/nicopasla/better-intra/commit/939360c))
- feat(students): group the window controls and lock page scroll ([a43503c](https://github.com/nicopasla/better-intra/commit/a43503c))
- feat(clusters): rework the map dialog chrome and active tab ([961f42e](https://github.com/nicopasla/better-intra/commit/961f42e))

### Bug fixes 🐛

- fix(projects): keep the retry counter in the header ([4f1e9d0](https://github.com/nicopasla/better-intra/commit/4f1e9d0))
- fix(projects): let the status tooltips escape the team card ([fefa1ca](https://github.com/nicopasla/better-intra/commit/fefa1ca))
- fix(graph): keep the toolbar controls readable ([0ed19dc](https://github.com/nicopasla/better-intra/commit/0ed19dc))
- fix(projects): keep the team cards and layout inside the page ([5968f69](https://github.com/nicopasla/better-intra/commit/5968f69))
- fix(theme): keep text selectable on project pages ([39b18bb](https://github.com/nicopasla/better-intra/commit/39b18bb))
- fix(subjects): tone the update badge border ([c350419](https://github.com/nicopasla/better-intra/commit/c350419))
- fix(theme): keep the v2 charts readable ([535b97c](https://github.com/nicopasla/better-intra/commit/535b97c))
- fix(profile): match the roulette badges to the other chips ([bdef505](https://github.com/nicopasla/better-intra/commit/bdef505))
- fix(events): pin exam close buttons to the left ([17c0293](https://github.com/nicopasla/better-intra/commit/17c0293))
- fix(events): add subscribers on waitlist events ([ef209e9](https://github.com/nicopasla/better-intra/commit/ef209e9))
- fix(clusters): turn the mi c2 and c3 avatars sideways ([87a944f](https://github.com/nicopasla/better-intra/commit/87a944f))
- fix(clusters): scope the map svg sizing to the map frame ([9162a7c](https://github.com/nicopasla/better-intra/commit/9162a7c))
- fix(friends): colour the refresh badge yellow ([307c796](https://github.com/nicopasla/better-intra/commit/307c796))
- fix(clusters): steady the active tab marker and card layout ([aa085e6](https://github.com/nicopasla/better-intra/commit/aa085e6))
- fix(clusters): hide the marker legend outside belgium ([a9c9919](https://github.com/nicopasla/better-intra/commit/a9c9919))
- fix(clusters): align the legend panel with the map controls ([2fdcc25](https://github.com/nicopasla/better-intra/commit/2fdcc25))
- fix(clusters): load seat avatars as the page in Firefox ([8ccae66](https://github.com/nicopasla/better-intra/commit/8ccae66))
- fix(render): update icon for event type in tooltip ([bed4aa7](https://github.com/nicopasla/better-intra/commit/bed4aa7))

### Maintenance 🧹

- chore: update SHI cluster ([6a8079f](https://github.com/nicopasla/better-intra/commit/6a8079f))
- chore: update FU cluster ([6ae7f0a](https://github.com/nicopasla/better-intra/commit/6ae7f0a))
- chore: update MI cluster ([44b14cb](https://github.com/nicopasla/better-intra/commit/44b14cb))
- chore: update submodule pointers ([4e45cc1](https://github.com/nicopasla/better-intra/commit/4e45cc1))

### Other Changes 🔄

- perf(projects): stop the refresh loop and trim the work ([aaa2da7](https://github.com/nicopasla/better-intra/commit/aaa2da7))
- style(projects): make the team titles readable ([68021c9](https://github.com/nicopasla/better-intra/commit/68021c9))
- style(projects): enlarge the team lock line and git field ([b2f6272](https://github.com/nicopasla/better-intra/commit/b2f6272))
- style(projects): round the project panel ([6b4c394](https://github.com/nicopasla/better-intra/commit/6b4c394))
- style(projects): shape the pagination and team avatars ([6c997f8](https://github.com/nicopasla/better-intra/commit/6c997f8))
- style(projects): refine the project header ([8ae2a9d](https://github.com/nicopasla/better-intra/commit/8ae2a9d))
- style(projects): tidy the description tab ([8093597](https://github.com/nicopasla/better-intra/commit/8093597))
- style(projects): shape the landing page actions ([b945a2e](https://github.com/nicopasla/better-intra/commit/b945a2e))
- refactor(projects): split the project page styles by page ([85bb532](https://github.com/nicopasla/better-intra/commit/85bb532))
- test: reset modules per file so mocks stay isolated ([75e6632](https://github.com/nicopasla/better-intra/commit/75e6632))
- docs: document the transit card's 42-online gate ([63d608d](https://github.com/nicopasla/better-intra/commit/63d608d))
- docs: document the wider transit board radius ([b3f84a1](https://github.com/nicopasla/better-intra/commit/b3f84a1))
- docs: document the transit board endpoints ([d5c61c3](https://github.com/nicopasla/better-intra/commit/d5c61c3))

## [1.11.15] - 2026-11-11

### Features 🎉

- feat(events): show event subscribers ([75698b8](https://github.com/nicopasla/better-intra/commit/75698b8))
- feat(clusters): report seats without a computer ([5927764](https://github.com/nicopasla/better-intra/commit/5927764))

### Bug fixes 🐛

- fix(friends): refresh from the cache chip ([396aca3](https://github.com/nicopasla/better-intra/commit/396aca3))
- fix(profile): keep badge text white ([e728098](https://github.com/nicopasla/better-intra/commit/e728098))
- fix(theme): keep coloured chip text readable ([10e81bd](https://github.com/nicopasla/better-intra/commit/10e81bd))
- fix(theme): stop container rule painting lucide icons ([86cc830](https://github.com/nicopasla/better-intra/commit/86cc830))
- fix(intra): stop stray selection when a dialog closes ([fc29ea5](https://github.com/nicopasla/better-intra/commit/fc29ea5))
- fix(theme): avoid white flash on intra page loads ([7e36ba5](https://github.com/nicopasla/better-intra/commit/7e36ba5))

### Maintenance 🧹

- chore: update worker submodule references ([af9a0a6](https://github.com/nicopasla/better-intra/commit/af9a0a6), [e0853a2](https://github.com/nicopasla/better-intra/commit/e0853a2), [25dc4a4](https://github.com/nicopasla/better-intra/commit/25dc4a4), [e9b5422](https://github.com/nicopasla/better-intra/commit/e9b5422), [ac0e2e1](https://github.com/nicopasla/better-intra/commit/ac0e2e1))
- chore: update MI cluster ([d48a84c](https://github.com/nicopasla/better-intra/commit/d48a84c))
- chore: add a cluster map preview script ([5bea4ca](https://github.com/nicopasla/better-intra/commit/5bea4ca))

## [1.11.14] - 2026-11-09

### Features 🎉

- feat(clusters): add the belgium floor plan to the map dialog ([cdd3831](https://github.com/nicopasla/better-intra/commit/cdd3831))
- feat(friends): render cached friends and refresh on demand ([ea8dc2e](https://github.com/nicopasla/better-intra/commit/ea8dc2e))
- feat(friends): rework the cache chip and refresh button ([dff79c5](https://github.com/nicopasla/better-intra/commit/dff79c5))

### Bug fixes 🐛

- fix(friends): improve tooltip messages in cache chip and widget rendering ([367c78f](https://github.com/nicopasla/better-intra/commit/367c78f))

### Maintenance 🧹

- chore: update worker submodule references ([3b7cd6b](https://github.com/nicopasla/better-intra/commit/3b7cd6b), [b39b7d3](https://github.com/nicopasla/better-intra/commit/b39b7d3), [9abe4fc](https://github.com/nicopasla/better-intra/commit/9abe4fc), [32011b2](https://github.com/nicopasla/better-intra/commit/32011b2))
- chore: ignore the r2 floor plan ([7bc8bee](https://github.com/nicopasla/better-intra/commit/7bc8bee))

### Other Changes 🔄

- style(friends): size the cache chip like the toolbar buttons ([6f0a943](https://github.com/nicopasla/better-intra/commit/6f0a943))

## [1.11.13] - 2026-11-06

### Features 🎉

- feat(clusters): label and restyle the report button ([44ebf89](https://github.com/nicopasla/better-intra/commit/44ebf89))
- feat(clusters): show icons in the broken-seat tooltip ([644725e](https://github.com/nicopasla/better-intra/commit/644725e))

### Bug fixes 🐛

- fix(achievements): show a trophy when the icon is missing ([2732e2e](https://github.com/nicopasla/better-intra/commit/2732e2e))
- fix(shortcuts): hide important links when no shortcuts are set ([b1ad435](https://github.com/nicopasla/better-intra/commit/b1ad435))
- fix(profile): read badge accent from inline styles too ([c9764f8](https://github.com/nicopasla/better-intra/commit/c9764f8))

### Maintenance 🧹

- chore: update worker submodule references ([45e25c9](https://github.com/nicopasla/better-intra/commit/45e25c9), [1aed1d2](https://github.com/nicopasla/better-intra/commit/1aed1d2), [0a2645c](https://github.com/nicopasla/better-intra/commit/0a2645c), [b249c92](https://github.com/nicopasla/better-intra/commit/b249c92))

### Other Changes 🔄

- perf(profile): cache roulette and eval stats per profile ([f4cd231](https://github.com/nicopasla/better-intra/commit/f4cd231))
- style(friends): port the pwa online filter control ([6a95689](https://github.com/nicopasla/better-intra/commit/6a95689))
- test(visuals): add avatar shape to the sanitize fixture ([3932971](https://github.com/nicopasla/better-intra/commit/3932971))

## [1.11.12] - 2026-11-05

### Features 🎉

- feat(clusters): flag minor seat issues on the map ([2af026b](https://github.com/nicopasla/better-intra/commit/2af026b))
- feat(clusters): add seat reports and friend rings ([2f8b89d](https://github.com/nicopasla/better-intra/commit/2f8b89d))
- feat(subjects): report subject versions to the worker ([c96ccf2](https://github.com/nicopasla/better-intra/commit/c96ccf2))

### Bug fixes 🐛

- fix(theme): use solid status colors in lemonade ([b009157](https://github.com/nicopasla/better-intra/commit/b009157))
- fix(clusters): rotate avatars on the left side of the mi map ([69783d7](https://github.com/nicopasla/better-intra/commit/69783d7))

### Maintenance 🧹

- chore: remove closed campuses ([405115d](https://github.com/nicopasla/better-intra/commit/405115d))
- chore(clusters): remove static crossed seats from Belgium maps ([cc450d7](https://github.com/nicopasla/better-intra/commit/cc450d7))

## [1.11.11] - 2026-11-02

### Features 🎉

- feat(clusters): highlight newer seats in the map dialog ([375a823](https://github.com/nicopasla/better-intra/commit/375a823))
- feat(profile): toggle settings preview between original and custom avatar ([0673314](https://github.com/nicopasla/better-intra/commit/0673314))

### Bug fixes 🐛

- fix(profile): show the selected avatar shape in the modal ([0807e5b](https://github.com/nicopasla/better-intra/commit/0807e5b))
- fix(docs): update compatibility table formatting for better readability ([8b2c350](https://github.com/nicopasla/better-intra/commit/8b2c350))
- fix(gitignore): remove specific HTML files from ignore list for cluster map builder ([b22e4bb](https://github.com/nicopasla/better-intra/commit/b22e4bb))
- fix(profile): make badge contrast readout more legible ([299fadb](https://github.com/nicopasla/better-intra/commit/299fadb))
- fix(profile): center avatar preview, add outline and enable modal tooltips ([c49033f](https://github.com/nicopasla/better-intra/commit/c49033f))
- fix(calendar): re-sync the ICS when subscriber counts change ([0a66839](https://github.com/nicopasla/better-intra/commit/0a66839))

### Maintenance 🧹

- chore: update SHI cluster ([170f463](https://github.com/nicopasla/better-intra/commit/170f463))
- chore: update SHI, FU, MI clusters ([02ea196](https://github.com/nicopasla/better-intra/commit/02ea196))
- chore: update SHI cluster ([d94385e](https://github.com/nicopasla/better-intra/commit/d94385e))
- chore: update MI cluster ([ed7ace4](https://github.com/nicopasla/better-intra/commit/ed7ace4))

### Other Changes 🔄

- docs: document the avatar relay secrets ([f3b2e4e](https://github.com/nicopasla/better-intra/commit/f3b2e4e))
- docs: document the avatar proxy secret ([e713004](https://github.com/nicopasla/better-intra/commit/e713004))


## [1.11.10] - 2026-10-29

### Bug fixes 🐛

- fix(profile): drop header card overflow clipping ([ce9ffbb](https://github.com/nicopasla/better-intra/commit/ce9ffbb))

## [1.11.9] - 2026-10-28

- feat(ext): show custom badges on profiles ([ff3b144](https://github.com/nicopasla/better-intra/commit/ff3b144))

### Bug fixes 🐛

- fix(ext): keep profile header cards from covering the sidebar ([0091911](https://github.com/nicopasla/better-intra/commit/0091911))
- fix(ext): target the important links slide for shortcuts ([237d8b5](https://github.com/nicopasla/better-intra/commit/237d8b5))
- fix: release closed dialog state and shadow roots ([195914b](https://github.com/nicopasla/better-intra/commit/195914b))
- fix(maps): improve layout ([e40c964](https://github.com/nicopasla/better-intra/commit/e40c964))

### Other Changes 🔄

- docs: use feature names as commit scopes ([5e4c415](https://github.com/nicopasla/better-intra/commit/5e4c415))
- style(ext): match the native badge style for custom badges ([4d48b24](https://github.com/nicopasla/better-intra/commit/4d48b24))
- docs(repo): document custom badges ([f45687e](https://github.com/nicopasla/better-intra/commit/f45687e))
- docs(repo): adopt conventional commit messages ([7273a60](https://github.com/nicopasla/better-intra/commit/7273a60))
- docs(repo): document event reminder cron ([8a4421f](https://github.com/nicopasla/better-intra/commit/8a4421f))
- perf: stop idle CPU work in the extension ([8c7d601](https://github.com/nicopasla/better-intra/commit/8c7d601))
- perf(clusters): cache seat geometry and revalidate map SVGs ([bd19603](https://github.com/nicopasla/better-intra/commit/bd19603))
- docs: make the Chrome listing plain text ([d85355d](https://github.com/nicopasla/better-intra/commit/d85355d))

## [1.11.8] - 2026-10-25

### Features 🎉

- feat(clusters): share cluster maps between extension and PWA ([4f56aef](https://github.com/nicopasla/better-intra/commit/4f56aef))
- feat(profile): sync group colours for the PWA ([8843e10](https://github.com/nicopasla/better-intra/commit/8843e10))
- feat(profile): sync captured group colours ([6495e41](https://github.com/nicopasla/better-intra/commit/6495e41))
- feat(profile): add shared avatar shape setting ([b4fbf60](https://github.com/nicopasla/better-intra/commit/b4fbf60))
- feat(profile): add vertical and diagonal badge shimmers ([7ad5aae](https://github.com/nicopasla/better-intra/commit/7ad5aae))

### Bug fixes 🐛

- fix(clusters): theme map furniture and refresh stale map caches ([2115079](https://github.com/nicopasla/better-intra/commit/2115079))
- fix(maps): move the SHI R12 label up ([f7dede0](https://github.com/nicopasla/better-intra/commit/f7dede0))
- fix(students): use solid badges and show wallet before eval ([9498f80](https://github.com/nicopasla/better-intra/commit/9498f80))
- fix(logtime): stop rounding the monthly goal up to 100% ([567cb50](https://github.com/nicopasla/better-intra/commit/567cb50))
- fix(profile): keep username badge text readable ([4cb7a76](https://github.com/nicopasla/better-intra/commit/4cb7a76))
- fix(profile): restore achievement icons ([dee3dd2](https://github.com/nicopasla/better-intra/commit/dee3dd2))
- fix(profile): stop badge rotation after one lap ([6e846fc](https://github.com/nicopasla/better-intra/commit/6e846fc))
- fix(hub): rewrite settings descriptions ([61a054e](https://github.com/nicopasla/better-intra/commit/61a054e))
- fix(hub): show sunrise before sunset in auto theme ([555aedd](https://github.com/nicopasla/better-intra/commit/555aedd))
- fix(hub): tighten tab spacing, remove tab strip scrollbar and fix sticky tabs ([894df5f](https://github.com/nicopasla/better-intra/commit/894df5f))
- fix(hub): keep panel borders and badge icon visibility ([4222634](https://github.com/nicopasla/better-intra/commit/4222634))

### Maintenance 🧹

- chore: update submodule references for better-intra-pwa and better-intra-worker ([3a2d010](https://github.com/nicopasla/better-intra/commit/3a2d010))
- chore(profile): sort username badge animations by name ([97d6e46](https://github.com/nicopasla/better-intra/commit/97d6e46))
- chore(git): add the cluster map builder to .gitignore ([6ef7ae8](https://github.com/nicopasla/better-intra/commit/6ef7ae8))

## [1.11.7] - 2026-10-22

### Features 🎉

- feat(hub): mark Project page add-on as experimental ([b2fbd10](https://github.com/nicopasla/better-intra/commit/b2fbd10))
- feat(notifications): deprecate Discord and remove quiet hours ([7559070](https://github.com/nicopasla/better-intra/commit/7559070))
- feat(profile): add per-card resets to username badge settings ([bbedb78](https://github.com/nicopasla/better-intra/commit/bbedb78))
- feat(profile): add reverse shimmer and polish username badge controls ([ce5f029](https://github.com/nicopasla/better-intra/commit/ce5f029))

### Bug fixes 🐛

- fix(logtime): keep events across view changes (#16) ([cfd0af8](https://github.com/nicopasla/better-intra/commit/cfd0af8))
- fix(hub): improve theme contrast (#15) ([ae12b3b](https://github.com/nicopasla/better-intra/commit/ae12b3b))
- fix(profile): pause username badge animation while title menu is open ([bab39ab](https://github.com/nicopasla/better-intra/commit/bab39ab))
- fix(logtime): keep month names from overflowing at large font scales ([1d6f6a4](https://github.com/nicopasla/better-intra/commit/1d6f6a4))
- fix(profile): align username badge settings cards ([7f57317](https://github.com/nicopasla/better-intra/commit/7f57317))

### Maintenance 🧹

- chore(worker): update eval notification timestamps ([2b070ec](https://github.com/nicopasla/better-intra/commit/2b070ec))

## [1.11.6] - 2026-10-19

### Features 🎉

- feat(profile): add name and username alignment and badge row start options ([dbc958b](https://github.com/nicopasla/better-intra/commit/dbc958b))

### Bug fixes 🐛

- fix(profile): preserve username badge dropdown when splitting the title ([32a7f40](https://github.com/nicopasla/better-intra/commit/32a7f40))

## [1.11.5] - 2026-10-19

### Features 🎉

- feat(profile): add customizable username badge and role badge alignment ([7b68b5d](https://github.com/nicopasla/better-intra/commit/7b68b5d))
- feat(profile): add neon, echo, soft blur and elastic badge animations ([44d9ea9](https://github.com/nicopasla/better-intra/commit/44d9ea9))
- feat(profile): pause badge animations on hover for text selection ([6dd1221](https://github.com/nicopasla/better-intra/commit/6dd1221))
- feat(site): add favicon and header logo ([ce949c9](https://github.com/nicopasla/better-intra/commit/ce949c9))
- feat(site): add a Mobile app tab linking to the PWA ([4620684](https://github.com/nicopasla/better-intra/commit/4620684))

### Bug fixes 🐛

- fix(profile): center single-line badges and color the title line ([86bd86a](https://github.com/nicopasla/better-intra/commit/86bd86a))
- fix(profile): show username badge title on a new line by default ([b6e8d75](https://github.com/nicopasla/better-intra/commit/b6e8d75))
- fix(profile): remove unnecessary line breaks in label for multi-line wrapping ([bd66571](https://github.com/nicopasla/better-intra/commit/bd66571))
- fix(styles): register checkbox, link and validator components ([2fbaeb6](https://github.com/nicopasla/better-intra/commit/2fbaeb6))

### Maintenance 🧹

- ci(pages): publish the site from a pages branch ([3c8b793](https://github.com/nicopasla/better-intra/commit/3c8b793))
- chore(skills): update daisyui skill to 5.7.x ([4fe05e3](https://github.com/nicopasla/better-intra/commit/4fe05e3))
- chore(skills): vendor cloudflare agent skills ([725655a](https://github.com/nicopasla/better-intra/commit/725655a))
- chore(sun-gaming): remove sun-gaming subproject ([7135b62](https://github.com/nicopasla/better-intra/commit/7135b62))

### Other Changes 🔄

- docs(agents): sync worker docs with D1 and external cron ([d0ba8cd](https://github.com/nicopasla/better-intra/commit/d0ba8cd))

## [1.11.4] - 2026-10-17

### Features 🎉

- feat(friends): add last connected sort ([b41bef3](https://github.com/nicopasla/better-intra/commit/b41bef3))

### Bug fixes 🐛

- fix(discord): stop disabling evaluations when Discord is turned off ([b81b0e3](https://github.com/nicopasla/better-intra/commit/b81b0e3))
- fix(font): keep intra icon fonts when forcing the selected font ([d9d7734](https://github.com/nicopasla/better-intra/commit/d9d7734))

## [1.11.3] - 2026-10-15

### Features 🎉

- feat(project-page): add download icon to project files ([3e0b940](https://github.com/nicopasla/better-intra/commit/3e0b940))

### Other Changes 🔄

- refactor(subjects): scrape update date client-side and drop cloud ([3dba17b](https://github.com/nicopasla/better-intra/commit/3dba17b))

## [1.11.2] - 2026-10-13

### Features 🎉

- feat(project-page): redesign 42 project page ([c19ff1f](https://github.com/nicopasla/better-intra/commit/c19ff1f))

### Bug fixes 🐛

- fix(calendar): normalize CRLF in ICS descriptions ([06e5118](https://github.com/nicopasla/better-intra/commit/06e5118))
- fix(theme): load preset daisyUI CSS into shadow roots on non-v3 hosts ([2964f49](https://github.com/nicopasla/better-intra/commit/2964f49))
- fix(friends): auto-push friends list to worker on add/remove ([3492fa3](https://github.com/nicopasla/better-intra/commit/3492fa3))
- fix(pace): accept negative days in pace toggle math ([918a880](https://github.com/nicopasla/better-intra/commit/918a880))

### Other Changes 🔄

- docs: note not to bump pwa submodule pointer ([cc0dd25](https://github.com/nicopasla/better-intra/commit/cc0dd25))

## [1.11.1] - 2026-10-11

### Bug fixes 🐛

- fix(theme): keep collapsed dark sidebar column transparent ([477e66e](https://github.com/nicopasla/better-intra/commit/477e66e))

## [1.11.0] - 2026-10-11

### Features 🎉

- feat(hub): add Notifications tab with Discord and mobile PWA ([0b180f2](https://github.com/nicopasla/better-intra/commit/0b180f2))
- feat(events): include description and subscriber counts in ICS ([ef0ead5](https://github.com/nicopasla/better-intra/commit/ef0ead5))
- feat(sessions): dedupe per device and group session list ([fc5f7b8](https://github.com/nicopasla/better-intra/commit/fc5f7b8))
- feat(students): add friends via long-press, drop copy-login ([d97fef3](https://github.com/nicopasla/better-intra/commit/d97fef3))
- feat: regenerate extension icons from new glyph and bump pwa submodule ([8efe714](https://github.com/nicopasla/better-intra/commit/8efe714))
- feat(friends): use ranking and direction-aware name sort icons ([f3baafb](https://github.com/nicopasla/better-intra/commit/f3baafb))
- feat(hub): add external what's new changelog with sidebar icon ([9d344b2](https://github.com/nicopasla/better-intra/commit/9d344b2))
- feat(themes): add community gallery, saved themes and scheduled light/dark ([39b8b3f](https://github.com/nicopasla/better-intra/commit/39b8b3f))
- feat(themes): add like and hide functionality, update schema for likes and author_hash ([2b98774](https://github.com/nicopasla/better-intra/commit/2b98774))
- feat(appearance): add 20 preset fonts and fix per-font previews in the hub ([b8aa068](https://github.com/nicopasla/better-intra/commit/b8aa068))
- feat(appearance): add a percentage font-scale input beside the size presets ([3078e0d](https://github.com/nicopasla/better-intra/commit/3078e0d))
- feat(themes): link community theme author to their intra profile ([3948169](https://github.com/nicopasla/better-intra/commit/3948169))
- feat(logtime): replace tracker mode dropdown with theme-colored buttons ([705ecd2](https://github.com/nicopasla/better-intra/commit/705ecd2))
- feat(appearance): group font settings into a single Fonts card ([efb86b4](https://github.com/nicopasla/better-intra/commit/efb86b4))
- feat(appearance): add community theme gallery, scheduled dark/light mode and campus sun times ([113a375](https://github.com/nicopasla/better-intra/commit/113a375))
- feat: confirm before switching back to v2 and rework confirm dialog buttons ([133ed78](https://github.com/nicopasla/better-intra/commit/133ed78))
- feat(hub): cloud status icon with connected/offline/error states and connect action ([2cd7ac9](https://github.com/nicopasla/better-intra/commit/2cd7ac9))
- feat(appearance): add per-component custom theme editor with preset overrides ([5a5e210](https://github.com/nicopasla/better-intra/commit/5a5e210))
- feat(appearance): add global font size presets ([7c9032d](https://github.com/nicopasla/better-intra/commit/7c9032d))

### Bug fixes 🐛

- fix(sessions): only track last used for the logging-in session ([1c6e2c4](https://github.com/nicopasla/better-intra/commit/1c6e2c4))
- fix(students): reliable long-press to add friends on touch ([9e831c0](https://github.com/nicopasla/better-intra/commit/9e831c0))
- fix(changelog): keep all entries so older releases can be shown ([51eede0](https://github.com/nicopasla/better-intra/commit/51eede0))
- fix(changelog): correct release versions and add older releases ([666e54f](https://github.com/nicopasla/better-intra/commit/666e54f))
- fix(profile): show exact wallet, rank and score values from native tooltips (#14) ([cf2424d](https://github.com/nicopasla/better-intra/commit/cf2424d))
- fix(confirm): green confirm buttons with a danger variant for destructive actions ([2338131](https://github.com/nicopasla/better-intra/commit/2338131))
- fix(subjects): shrink subject-update badge and stop font-preset inflation ([2c012af](https://github.com/nicopasla/better-intra/commit/2c012af))
- fix(friends): use ghost icon for empty states instead of filled circles ([953d63e](https://github.com/nicopasla/better-intra/commit/953d63e))
- fix(font): force selected font over Intra hardcoded families ([2cf996e](https://github.com/nicopasla/better-intra/commit/2cf996e))

### Other Changes 🔄

- docs: clarify pwa version is bumped at commit time ([ff0cb30](https://github.com/nicopasla/better-intra/commit/ff0cb30))
- revert(students): remove long-press add-friend ([d427f0f](https://github.com/nicopasla/better-intra/commit/d427f0f))
- docs: add pwa versioning rule to agents guide ([a625bce](https://github.com/nicopasla/better-intra/commit/a625bce))
- refactor(hub): split settings modal into modules and improve mobile responsiveness ([91f1785](https://github.com/nicopasla/better-intra/commit/91f1785))

## [1.10.0] - 2026-09-28

### Features 🎉

- feat(account): restore configurable manual/auto push, default manual ([25e73b7](https://github.com/nicopasla/better-intra/commit/25e73b7))
- feat(account): show date and hour in the backups list ([a427adb](https://github.com/nicopasla/better-intra/commit/a427adb))
- feat(sortable): migrate drag-and-drop lists to sortablejs ([602b210](https://github.com/nicopasla/better-intra/commit/602b210))
- feat(floating): add positionFloating utility for dynamic tooltip positioning ([8f2706b](https://github.com/nicopasla/better-intra/commit/8f2706b))
- feat(account): show session time alongside the date ([3b8ba09](https://github.com/nicopasla/better-intra/commit/3b8ba09))
- feat(popup): open account settings from the toolbar ([f0cc867](https://github.com/nicopasla/better-intra/commit/f0cc867))
- feat(welcome): add font selection and fix footer layout ([345f475](https://github.com/nicopasla/better-intra/commit/345f475))
- feat(streak): add date range to streak calculations and display ([6ff34f0](https://github.com/nicopasla/better-intra/commit/6ff34f0))
- feat(logtime): gate header emoji total behind an off-by-default setting ([3130a4c](https://github.com/nicopasla/better-intra/commit/3130a4c))
- feat(logtime): add streak chip and popover ([8197ade](https://github.com/nicopasla/better-intra/commit/8197ade))
- feat(students): match grid layout across Future students and Pisciners tabs ([5e7ee15](https://github.com/nicopasla/better-intra/commit/5e7ee15))
- feat(account): add cloud backups, three-way merge and conflict review ([9e0c44a](https://github.com/nicopasla/better-intra/commit/9e0c44a))
- feat(account): add hub Account tab, popup launcher, and session controls ([ff317a6](https://github.com/nicopasla/better-intra/commit/ff317a6))
- feat(account): add device sessions list, revoke and device names ([62bd37c](https://github.com/nicopasla/better-intra/commit/62bd37c))
- feat(profile): center and enlarge the level digit when hiding the leading zero ([59d442d](https://github.com/nicopasla/better-intra/commit/59d442d))
- feat(students): server-side roster pagination and wallet/eval badges ([be2c384](https://github.com/nicopasla/better-intra/commit/be2c384))
- feat(clusters): add map dialog tour and responsive settings ([317a99f](https://github.com/nicopasla/better-intra/commit/317a99f))
- feat(welcome): add first-run welcome screen and guided tour ([89059d7](https://github.com/nicopasla/better-intra/commit/89059d7))
- feat(profile): add seishin/twilight themes, more theme selectors, and level padding toggle ([1598cb3](https://github.com/nicopasla/better-intra/commit/1598cb3))
- feat(theme): add 'seishin' theme with custom color settings #13 ([eae92e1](https://github.com/nicopasla/better-intra/commit/eae92e1))

### Bug fixes 🐛

- fix(backup): exclude cloud sync state from exports and imports ([7634809](https://github.com/nicopasla/better-intra/commit/7634809))
- fix(cloud): include badge order and sync only on Save & Reload ([0cffd1f](https://github.com/nicopasla/better-intra/commit/0cffd1f))
- fix(profile): seed info card accent color before first render ([b4869a4](https://github.com/nicopasla/better-intra/commit/b4869a4))
- fix(profile): show campus flag early and keep it across re-renders ([7166d12](https://github.com/nicopasla/better-intra/commit/7166d12))
- fix(theme): apply preset colors to the Intra page background ([f3ea430](https://github.com/nicopasla/better-intra/commit/f3ea430))
- fix(students): revert STUDENTS_CACHE_TTL to 24 hours for consistency ([cc749ed](https://github.com/nicopasla/better-intra/commit/cc749ed))
- fix(students): align piscine calendar badge colors and radius with cards ([d3b7bb7](https://github.com/nicopasla/better-intra/commit/d3b7bb7))
- fix(students): update STUDENTS_CACHE_TTL to 7 days for improved caching ([0ada306](https://github.com/nicopasla/better-intra/commit/0ada306))
- fix(hub): move level leading-zero setting to the dashboard section ([9ec6b5f](https://github.com/nicopasla/better-intra/commit/9ec6b5f))
- fix(welcome): only show on the logged-in profile and re-run after restore ([2e86fc3](https://github.com/nicopasla/better-intra/commit/2e86fc3))
- fix(profile): preserve width when hiding level leading zero ([2cb14aa](https://github.com/nicopasla/better-intra/commit/2cb14aa))

### Maintenance 🧹

- chore(brave): implement script to resolve Brave binary path per OS ([c2aca10](https://github.com/nicopasla/better-intra/commit/c2aca10))
- chore(profile): remove stale comment in level padding ([ba4bb72](https://github.com/nicopasla/better-intra/commit/ba4bb72))

### Other Changes 🔄

- perf(css): lazy-load custom daisyUI themes into shadow roots ([3e87bac](https://github.com/nicopasla/better-intra/commit/3e87bac))
- perf(popup): load shared CSS via link instead of inlining in popup.js ([d3d0165](https://github.com/nicopasla/better-intra/commit/d3d0165))
- perf(css): scope Tailwind to src, trim daisyUI components, and minify CSS ([49a1b01](https://github.com/nicopasla/better-intra/commit/49a1b01))
- refactor(worker): centralize API base URL and add workerFetch helper ([26d3077](https://github.com/nicopasla/better-intra/commit/26d3077))
- refactor(dates): share absolute date formatter ([bb0b2a3](https://github.com/nicopasla/better-intra/commit/bb0b2a3))
- refactor(utils): add shared style injection helper ([c92901e](https://github.com/nicopasla/better-intra/commit/c92901e))
- refactor(intrapy): share token wait and API fetch helpers ([dca8af4](https://github.com/nicopasla/better-intra/commit/dca8af4))
- refactor(config): add typed setConfig and share legacy JSON parsing ([eeac1e0](https://github.com/nicopasla/better-intra/commit/eeac1e0))
- refactor(utils): centralize color math with colord ([2991537](https://github.com/nicopasla/better-intra/commit/2991537))
- docs: add single-line commit message rule to AGENTS.md ([b362d45](https://github.com/nicopasla/better-intra/commit/b362d45))
- refactor(clusters): remove the native cluster-map page injection ([fca8936](https://github.com/nicopasla/better-intra/commit/fca8936))
- perf(content): split content script into a boot + lazy ESM chunks ([2c89f49](https://github.com/nicopasla/better-intra/commit/2c89f49))
- perf(api): raise friends cache TTL and update worker for token fallback fix ([dec04db](https://github.com/nicopasla/better-intra/commit/dec04db))

## [1.9.1] - 2026-09-24

### Features 🎉

- feat(theme): always share the profile theme ([df59c93](https://github.com/nicopasla/better-intra/commit/df59c93))
- feat(hub): add history for imported custom fonts ([4c6b007](https://github.com/nicopasla/better-intra/commit/4c6b007))

### Bug fixes 🐛

- fix(logtime): keep phoenix hover working across badge re-renders ([5ac53de](https://github.com/nicopasla/better-intra/commit/5ac53de))
- fix(ui): use theme-aware self-test for adopted sheets ([b2b90f1](https://github.com/nicopasla/better-intra/commit/b2b90f1))
- fix: restore daisyUI badges and fix marks sort panel detection ([50d7712](https://github.com/nicopasla/better-intra/commit/50d7712))
- fix: re-apply project badges after card re-renders ([08cc59f](https://github.com/nicopasla/better-intra/commit/08cc59f))
- fix: self-style project badges and wait for marks panel ([5d4f766](https://github.com/nicopasla/better-intra/commit/5d4f766))
- fix: restore shared CSS injection and profile re-init ([7f3952d](https://github.com/nicopasla/better-intra/commit/7f3952d))
- fix: fall back when shared CSS cannot be adopted ([de05d95](https://github.com/nicopasla/better-intra/commit/de05d95))
- fix(theme): remove theme revert button ([58edbc3](https://github.com/nicopasla/better-intra/commit/58edbc3))
- fix(profile): re-apply shared theme on background revalidation ([e63b287](https://github.com/nicopasla/better-intra/commit/e63b287))

### Maintenance 🧹

- chore(manifest): add author ([59d7564](https://github.com/nicopasla/better-intra/commit/59d7564))

### Other Changes 🔄

- revert(ui): use simple shared CSS injection and fix hub scroll ([51e4171](https://github.com/nicopasla/better-intra/commit/51e4171))
- perf(ui): self-verifying shared CSS via adopted stylesheets ([48be293](https://github.com/nicopasla/better-intra/commit/48be293))
- perf(ui): self-verifying shared CSS via adopted stylesheets ([0769409](https://github.com/nicopasla/better-intra/commit/0769409))
- perf: consolidate startup DOM polling ([c6ff8f2](https://github.com/nicopasla/better-intra/commit/c6ff8f2))
- perf(tooltip): fast-path hover handling ([6f1b42e](https://github.com/nicopasla/better-intra/commit/6f1b42e))
- perf(visuals): prune profile visuals cache ([f362f19](https://github.com/nicopasla/better-intra/commit/f362f19))
- perf: pause background polling when tab hidden ([7fdaffe](https://github.com/nicopasla/better-intra/commit/7fdaffe))
- perf(ui): share shadow CSS via adopted stylesheets ([873990c](https://github.com/nicopasla/better-intra/commit/873990c))
- perf: cut idle work in layout, shortcuts, and theme watcher ([e6b55ca](https://github.com/nicopasla/better-intra/commit/e6b55ca))
- perf(ui): respect reduced-motion and disable-animations ([f1fddf3](https://github.com/nicopasla/better-intra/commit/f1fddf3))
- perf(hub): lazy-render panels and load options in parallel ([d810397](https://github.com/nicopasla/better-intra/commit/d810397))
- perf(profile): stop perpetual milestone animation and tame observers ([1db33bd](https://github.com/nicopasla/better-intra/commit/1db33bd))

## [1.9.0] - 2026-09-23

### Features 🎉

- feat(hub): use confirm dialog, search empty state, and sub-tab toggle scoping ([204a858](https://github.com/nicopasla/better-intra/commit/204a858))
- feat(hub): add Appearance tab with Logtime sub-tab, search, and settings reorg ([8a47776](https://github.com/nicopasla/better-intra/commit/8a47776))
- feat(students): polish piscine calendar and future-student sorting ([afb1350](https://github.com/nicopasla/better-intra/commit/afb1350))
- feat(students): rework piscine picker into a multi-year calendar ([9ea37da](https://github.com/nicopasla/better-intra/commit/9ea37da))
- feat(hub): refactor star and follower count fetching to use promises and add lazy loading for about panel ([e489dc1](https://github.com/nicopasla/better-intra/commit/e489dc1))
- feat(hub): implement growth chart rendering ([c986b3b](https://github.com/nicopasla/better-intra/commit/c986b3b))
- feat(ui): add sidebar button animations and update students button color ([f7f75c4](https://github.com/nicopasla/better-intra/commit/f7f75c4))
- feat(worker): implement encryptBytes and decryptBytes functions for secure data handling ([28750a1](https://github.com/nicopasla/better-intra/commit/28750a1))
- feat(students): implement tab overflow handling and dropdown for tab selection ([9ca211e](https://github.com/nicopasla/better-intra/commit/9ca211e))
- feat(profile): add SHARE_LOOK option and implement profile theme sharing ([9f50eac](https://github.com/nicopasla/better-intra/commit/9f50eac))
- feat(hub): import a local font file for the Intra font ([3d2e986](https://github.com/nicopasla/better-intra/commit/3d2e986))
- feat(fonts): configurable Intra font applied across the whole site ([57c7811](https://github.com/nicopasla/better-intra/commit/57c7811))
- feat: add JetBrains Mono font for improved typography ([4996279](https://github.com/nicopasla/better-intra/commit/4996279))
- feat(hub): enhance country stats with campuses ([8eaac63](https://github.com/nicopasla/better-intra/commit/8eaac63))
- feat(blackhole): implement V2 blackhole mode with countdown option ([99dd49b](https://github.com/nicopasla/better-intra/commit/99dd49b))

### Bug fixes 🐛

- fix(discord): match user badge to button size and make test button reliable ([6496e84](https://github.com/nicopasla/better-intra/commit/6496e84))
- fix(hub): make about footer license clickable and campus-agnostic ([a274b3d](https://github.com/nicopasla/better-intra/commit/a274b3d))
- fix(tests): ensure test environment uses thread pool and isolation settings ([fd3f33c](https://github.com/nicopasla/better-intra/commit/fd3f33c))
- fix(ci): pass commit list via env to avoid shell quoting errors in release drafter ([378ea5b](https://github.com/nicopasla/better-intra/commit/378ea5b))
- fix(friends): show a load error instead of "No friends yet" on failure ([606ff21](https://github.com/nicopasla/better-intra/commit/606ff21))
- fix(logtime): stop forcing manual scroll restoration on every page ([ff4dc98](https://github.com/nicopasla/better-intra/commit/ff4dc98))
- fix(announcement): keep a dismissed banner dismissed across restarts ([1750bd9](https://github.com/nicopasla/better-intra/commit/1750bd9))
- fix(profile): stop hiding the avatar after the watcher stops ([7b624e1](https://github.com/nicopasla/better-intra/commit/7b624e1))
- fix(profile): parse Intra dates as UTC in achievements and freeze ([5e9a632](https://github.com/nicopasla/better-intra/commit/5e9a632))
- fix(ui): update close button SVG size across multiple components ([f90b592](https://github.com/nicopasla/better-intra/commit/f90b592))
- fix(package): remove unnecessary --remote flag from deploy script ([b916bd0](https://github.com/nicopasla/better-intra/commit/b916bd0))
- fix(map-dialog): add close button SVG icon ([5c48b7d](https://github.com/nicopasla/better-intra/commit/5c48b7d))
- fix(account): make cloud login reliable and repair toolbar popup ([867d180](https://github.com/nicopasla/better-intra/commit/867d180))
- fix(readme): update support section for donations and remove duplicate content ([4cbde45](https://github.com/nicopasla/better-intra/commit/4cbde45))
- fix(clusters): fall back to the first SVG when no seats exist ([0deea7c](https://github.com/nicopasla/better-intra/commit/0deea7c))
- fix(clusters): key campus staleness on the campus id ([dfb4bee](https://github.com/nicopasla/better-intra/commit/dfb4bee))
- fix(announcement): only allow http(s) links ([d8b0296](https://github.com/nicopasla/better-intra/commit/d8b0296))
- fix(logtime): ignore error payloads and replay stats ([65902e7](https://github.com/nicopasla/better-intra/commit/65902e7))
- fix(clusters): harden the cluster SVG sanitizer ([e0c0cec](https://github.com/nicopasla/better-intra/commit/e0c0cec))
- fix(hub): never export or restore credentials in backups ([922e00d](https://github.com/nicopasla/better-intra/commit/922e00d))
- fix(profile): sanitize visuals coming from other users ([87fa789](https://github.com/nicopasla/better-intra/commit/87fa789))
- fix(account): ignore unsolicited auth callbacks ([c673275](https://github.com/nicopasla/better-intra/commit/c673275))
- fix(profile): remove transcript dialog from DOM on Escape ([574fa3c](https://github.com/nicopasla/better-intra/commit/574fa3c))
- fix(profile): remove visuals dialog from DOM on Escape ([145c3bf](https://github.com/nicopasla/better-intra/commit/145c3bf))
- fix(profile): escape seat id in selector and stop poll on error ([5bf806a](https://github.com/nicopasla/better-intra/commit/5bf806a))
- fix(logtime): label heatmap columns by their latest year ([5ec9577](https://github.com/nicopasla/better-intra/commit/5ec9577))
- fix(profile): parse marks dates as UTC and drop innerHTML usage ([e2b9b2e](https://github.com/nicopasla/better-intra/commit/e2b9b2e))
- fix(logtime): parse last-seen date as local time ([e4e4e76](https://github.com/nicopasla/better-intra/commit/e4e4e76))
- fix(logtime): never render "4h60" and parse week days as local time ([eda6979](https://github.com/nicopasla/better-intra/commit/eda6979))
- fix(hub): keep an explicitly empty feature list and write only on change ([3076b2e](https://github.com/nicopasla/better-intra/commit/3076b2e))
- fix(clusters): guard cluster dialog and skip timers when closed mid-load ([0748ef9](https://github.com/nicopasla/better-intra/commit/0748ef9))
- fix(profile): guard students dialog against double opening ([5fb88d2](https://github.com/nicopasla/better-intra/commit/5fb88d2))
- fix(discord): drop storage listener when panel unmounts ([faf97e9](https://github.com/nicopasla/better-intra/commit/faf97e9))
- fix(profile): keep mutation observer alive until profile card exists ([5904282](https://github.com/nicopasla/better-intra/commit/5904282))
- fix(profile): run dashboard layout manager once, on the dashboard only ([e1277d3](https://github.com/nicopasla/better-intra/commit/e1277d3))
- fix(profile): cap pending-evaluations scan to ~10s ([da3f715](https://github.com/nicopasla/better-intra/commit/da3f715))
- fix(clusters): stop infinite map poll and target the real map SVG ([17677b0](https://github.com/nicopasla/better-intra/commit/17677b0))

### Maintenance 🧹

- chore(package): update devDependencies to latest versions ([1d74461](https://github.com/nicopasla/better-intra/commit/1d74461))
- chore(package): update devDependencies to latest versions ([09186da](https://github.com/nicopasla/better-intra/commit/09186da))
- chore(hub): remove sponsor button from about panel ([4da3f1f](https://github.com/nicopasla/better-intra/commit/4da3f1f))
- chore(background): remove stray BOM ([9e74602](https://github.com/nicopasla/better-intra/commit/9e74602))

### Other Changes 🔄

- perf(campus): serve cached campus file and refresh behind ([44a88e1](https://github.com/nicopasla/better-intra/commit/44a88e1))
- refactor(friends): remove debugRowAlignment function to clean up code ([4eaca5b](https://github.com/nicopasla/better-intra/commit/4eaca5b))
- test: add vitest defines and tests for the new helpers ([31449d9](https://github.com/nicopasla/better-intra/commit/31449d9))
- perf(config): batch storage reads with getConfigMany ([bbc358e](https://github.com/nicopasla/better-intra/commit/bbc358e))
- docs: credit BetterIntraRemake for ported leak and bug fixes ([64184a5](https://github.com/nicopasla/better-intra/commit/64184a5))

## [1.8.6] - 2026-09-08

### Features 🎉

- feat(cron): update refresh schedule for future students ([7111247](https://github.com/nicopasla/better-intra/commit/7111247))
- feat(friends): add medal display for friend ranks and update UI accordingly ([f5c3273](https://github.com/nicopasla/better-intra/commit/f5c3273))

## [1.8.5] - 2026-09-07

### Features 🎉

- feat(friends): redesign friends widget UI ([5c4c99b](https://github.com/nicopasla/better-intra/commit/5c4c99b))

### Maintenance 🧹

- chore(discord): add steps to Discord integration process ([e29842e](https://github.com/nicopasla/better-intra/commit/e29842e))
- chore(hub): rename color value from Coffee to Aubergine ([0f4a92f](https://github.com/nicopasla/better-intra/commit/0f4a92f))

## [1.8.4] - 2026-09-05

### Features 🎉

- feat(logtime): add selectable rainbow color palette when goal is met ([3634567](https://github.com/nicopasla/better-intra/commit/3634567))
- feat(profile): badge customization, reorder/hide ([c17f59c](https://github.com/nicopasla/better-intra/commit/c17f59c))

### Bug fixes 🐛

- fix(subjects): stop showing updated badge when offline or without baseline ([a16f090](https://github.com/nicopasla/better-intra/commit/a16f090))
- fix(profile): wrap native title badges to prevent banner overflow ([8fd5ce9](https://github.com/nicopasla/better-intra/commit/8fd5ce9))
- fix: update belgium.json ([a0821a4](https://github.com/nicopasla/better-intra/commit/a0821a4))
- fix(profile): resolve holy graph login on default profile page ([47f75f9](https://github.com/nicopasla/better-intra/commit/47f75f9))

### Maintenance 🧹

- chore(profile): lay badge color and wrap toggle out on the same row ([6235fb1](https://github.com/nicopasla/better-intra/commit/6235fb1))

## [1.8.3] - 2026-08-30

### Features 🎉

- feat(logtime): enhance header functionality with overflow measurement ([10e390e](https://github.com/nicopasla/better-intra/commit/10e390e))
- feat(hub): add reload campus config action to settings ([c755e36](https://github.com/nicopasla/better-intra/commit/c755e36))
- feat(campus): add exit sign functionality with SVG rendering and configuration ([f19802c](https://github.com/nicopasla/better-intra/commit/f19802c))
- feat(hub): add newToday stat to follower count and update display labels ([6009a8b](https://github.com/nicopasla/better-intra/commit/6009a8b))
- feat(hub): reorganize feature definitions and enhance profile settings ([2e0fef8](https://github.com/nicopasla/better-intra/commit/2e0fef8))
- feat(hub): update feature card options and add community sharing for subject tracker ([157466e](https://github.com/nicopasla/better-intra/commit/157466e))
- feat(subject-tracker): implement subject tracking feature ([9b5fefe](https://github.com/nicopasla/better-intra/commit/9b5fefe))
- feat(logtime): clean month cards and add carousel view ([e706d18](https://github.com/nicopasla/better-intra/commit/e706d18))

### Bug fixes 🐛

- fix(profile): keep the roulette card orderable and soften the placeholders ([395d6c8](https://github.com/nicopasla/better-intra/commit/395d6c8))

### Other Changes 🔄

- Merge pull request #5 from Keke712:feat/logtime-carousel ([917ed9b](https://github.com/nicopasla/better-intra/commit/917ed9b))
- Merge branch 'main' into feat/logtime-carousel ([33075c0](https://github.com/nicopasla/better-intra/commit/33075c0))
- revert(logtime): restore month card styling, keep carousel view ([a949dfb](https://github.com/nicopasla/better-intra/commit/a949dfb))
- Merge pull request #6 from Keke712:feat/profile-lazy-loading ([0d1d033](https://github.com/nicopasla/better-intra/commit/0d1d033))
- Merge branch 'main' into feat/profile-lazy-loading ([03e39cf](https://github.com/nicopasla/better-intra/commit/03e39cf))
- perf(profile): hold the marks and freeze slots while intra data loads ([56a6db5](https://github.com/nicopasla/better-intra/commit/56a6db5))
- perf(profile): mount the roulette card before its worker data arrives ([338a5d6](https://github.com/nicopasla/better-intra/commit/338a5d6))

## [1.8.2] - 2026-08-24

### Features 🎉

- feat(hub): add community stats ([22042e9](https://github.com/nicopasla/better-intra/commit/22042e9))
- feat(campuses): add multiple campuses with cluster data ([96d6b27](https://github.com/nicopasla/better-intra/commit/96d6b27))
- feat(map-dialog): add settings button and enhance UI for cluster dialog ([f0c5603](https://github.com/nicopasla/better-intra/commit/f0c5603))
- feat(clusters): add clusters button to the sidebar ([1cbd766](https://github.com/nicopasla/better-intra/commit/1cbd766))
- feat(dialogs): add resizable functionality and maximize/minimize buttons ([34fef82](https://github.com/nicopasla/better-intra/commit/34fef82))

### Bug fixes 🐛

- fix(calendar): update border color to use var(--color-info) for consistency ([619767c](https://github.com/nicopasla/better-intra/commit/619767c))
- fix(luanda): update cluster IDs to match new data ([82cadc9](https://github.com/nicopasla/better-intra/commit/82cadc9))
- fix(map-dialog): add dropdown when tabs overflow ([1111206](https://github.com/nicopasla/better-intra/commit/1111206))
- fix(map-dialog): update seat ID handling to use normalizeSeatId function ([3d51ca6](https://github.com/nicopasla/better-intra/commit/3d51ca6))
- fix(belgium): correct cluster IDs ([dd49105](https://github.com/nicopasla/better-intra/commit/dd49105))
- fix(map-dialog): adjust padding and font sizes for active tab elements ([39bf898](https://github.com/nicopasla/better-intra/commit/39bf898))
- fix(map-dialog): enhance scrollbar styling ([b291e19](https://github.com/nicopasla/better-intra/commit/b291e19))

### Other Changes 🔄

- refactor(clusters): split map-dialog ([f2ba5cd](https://github.com/nicopasla/better-intra/commit/f2ba5cd))
- refactor(seats): implement normalizeSeatId function and update seat ID handling ([8dce219](https://github.com/nicopasla/better-intra/commit/8dce219))

## [1.8.1] - 2026-08-18

### Features 🎉

- feat(map-dialog): enhance active cluster handling ([5b5a34e](https://github.com/nicopasla/better-intra/commit/5b5a34e))
- feat(students): fetch future students from dedicated endpoint ([68457c7](https://github.com/nicopasla/better-intra/commit/68457c7))
- feat(map-dialog): add sort options for the active users tab ([ac7bf1e](https://github.com/nicopasla/better-intra/commit/ac7bf1e))
- feat(account): use daisyUI alert prompt with green/red buttons for restore ([d805948](https://github.com/nicopasla/better-intra/commit/d805948))
- feat(account): implement cloud settings restoration and update host permissions ([311e85c](https://github.com/nicopasla/better-intra/commit/311e85c))
- feat(map-dialog): implement active user presence tab ([6ee57de](https://github.com/nicopasla/better-intra/commit/6ee57de))

### Bug fixes 🐛

- fix(worker): fall back to jsDelivr CDN when GitHub raw is unavailable ([db4842f](https://github.com/nicopasla/better-intra/commit/db4842f))
- fix(badges): enhance badge URL resolution logic to support suffix matching ([a35e23e](https://github.com/nicopasla/better-intra/commit/a35e23e))
- fix(clusters): load campus JSON from gh proxy in dialog when not connected ([173b7af](https://github.com/nicopasla/better-intra/commit/173b7af))
- fix(profile): match info card badge corner radius to rounded-xl ([ad57974](https://github.com/nicopasla/better-intra/commit/ad57974))
- fix(logtime): update fetch old data to use the latest hook date ([3b069af](https://github.com/nicopasla/better-intra/commit/3b069af))
- fix(map-dialog): adjust padding for wifi user list display ([03d0620](https://github.com/nicopasla/better-intra/commit/03d0620))
- fix(map-dialog): improve seat glow functionality ([2fdcf69](https://github.com/nicopasla/better-intra/commit/2fdcf69))
- fix(map-dialog): enhance zoom functionality ([d5ad4b8](https://github.com/nicopasla/better-intra/commit/d5ad4b8))

### Other Changes 🔄

- refactor(map-dialog): remove unused Wi-Fi rendering logic and adjust active list padding ([a198ccd](https://github.com/nicopasla/better-intra/commit/a198ccd))

## [1.8.0] - 2026-08-10

### Features 🎉

- feat(clusters): replace grip-vertical SVG with clusters SVG in hub settings and profile ([da75562](https://github.com/nicopasla/better-intra/commit/da75562))
- feat(friends): add close on outside click functionality ([b50c510](https://github.com/nicopasla/better-intra/commit/b50c510))
- feat(map-dialog): add zoom reset functionality ([d42020c](https://github.com/nicopasla/better-intra/commit/d42020c))
- feat(issue-templates): add bug report, feature request templates, and pull request template ([46b4df4](https://github.com/nicopasla/better-intra/commit/46b4df4))
- feat(students): add clipboard functionality for student login copying ([a1be13f](https://github.com/nicopasla/better-intra/commit/a1be13f))
- feat(students): add isPisciner function to check student eligibility ([0fff8ed](https://github.com/nicopasla/better-intra/commit/0fff8ed))
- feat(piscines): add cursus field to selectedPiscine and update related functions ([8a4fa08](https://github.com/nicopasla/better-intra/commit/8a4fa08))
- feat(piscines): add piscines cards navigation ([37786f4](https://github.com/nicopasla/better-intra/commit/37786f4))
- feat(students): enhance filter menu rendering and logic for student tab ([225bbb1](https://github.com/nicopasla/better-intra/commit/225bbb1))
- feat(marks): improve caching logic and refactor entry collection for enhanced marks display ([09763aa](https://github.com/nicopasla/better-intra/commit/09763aa))
- feat(popup): implement placeholder rendering for non-Intra URLs ([5b8a6ae](https://github.com/nicopasla/better-intra/commit/5b8a6ae))
- feat(account): remove 'Open Intra' button and associated handler from account UI ([d867080](https://github.com/nicopasla/better-intra/commit/d867080))
- feat(scale-team): add styles for evaluation page components and improve color consistency ([6b69dca](https://github.com/nicopasla/better-intra/commit/6b69dca))
- feat(clusters): simplify campus selection logic and improve error handling for cluster data ([4af29c0](https://github.com/nicopasla/better-intra/commit/4af29c0))
- feat(students): enhance sorting logic for filtered student entries based on status ([3206304](https://github.com/nicopasla/better-intra/commit/3206304))
- feat(roulette): adjust success percentage threshold for badge color indication ([2b63834](https://github.com/nicopasla/better-intra/commit/2b63834))
- feat(students): update row class logic to include 'pisciners' tab for inactive state ([a7c6f8b](https://github.com/nicopasla/better-intra/commit/a7c6f8b))
- feat(announcement): add support for announcement links and enhance dismissal logic ([5716ec1](https://github.com/nicopasla/better-intra/commit/5716ec1))
- feat(announcement): enhance announcement banner with level-based styling and dismissal logic ([9f161c9](https://github.com/nicopasla/better-intra/commit/9f161c9))
- feat(announcement): implement announcement banner functionality ([028eb94](https://github.com/nicopasla/better-intra/commit/028eb94))
- feat(theme): add getIsLight function to determine if the current theme is light ([d8ab265](https://github.com/nicopasla/better-intra/commit/d8ab265))
- feat(clusters): add clusters for every 42 campus ([6c2000f](https://github.com/nicopasla/better-intra/commit/6c2000f))
- feat: enhance tooltip functionality across the extension ([733c966](https://github.com/nicopasla/better-intra/commit/733c966))
- feat(campuses): add timezone information for campuses ([cadb05c](https://github.com/nicopasla/better-intra/commit/cadb05c))
- feat(campuses): add new campuses to the campuses list ([443261d](https://github.com/nicopasla/better-intra/commit/443261d))
- feat(students): add level display  for old piscines and students ([2a9157f](https://github.com/nicopasla/better-intra/commit/2a9157f))

### Bug fixes 🐛

- fix(seat-overlays): add round property for circular seat overlays ([96a1908](https://github.com/nicopasla/better-intra/commit/96a1908))
- fix(campuses): remove outdated campuses from the list ([2c2c000](https://github.com/nicopasla/better-intra/commit/2c2c000))

### Other Changes 🔄

- refactor(map-dialog): remove debug logging from cluster dialog and cache functions ([c1471e0](https://github.com/nicopasla/better-intra/commit/c1471e0))

## [1.7.2] - 2026-08-02

### Features 🎉

- feat(tooltip): improve tooltip behavior and styling for better UX ([3dcfb8e](https://github.com/nicopasla/better-intra/commit/3dcfb8e))
- feat(roulette): add countdown component with shared styles ([265f9c9](https://github.com/nicopasla/better-intra/commit/265f9c9))
- feat(students): polish filter dropdown UX and use lucide icons ([4f24507](https://github.com/nicopasla/better-intra/commit/4f24507))
- feat(students): show full dates, labels, and colors on badges ([3c5ac54](https://github.com/nicopasla/better-intra/commit/3c5ac54))
- feat(students): add piscine intake filter and refine status filters ([bd30a33](https://github.com/nicopasla/better-intra/commit/bd30a33))
- feat(students): add pool month and year filters to students dialog ([5bdd847](https://github.com/nicopasla/better-intra/commit/5bdd847))

### Bug fixes 🐛

- fix(hub): drop legacy sidebar nav support ([10becef](https://github.com/nicopasla/better-intra/commit/10becef))
- fix(students): position students button third in sidebar, drop legacy variant ([0e36317](https://github.com/nicopasla/better-intra/commit/0e36317))

### Other Changes 🔄

- refactor(freeze): share daisyUI countdown component with roulette ([023688e](https://github.com/nicopasla/better-intra/commit/023688e))

## [1.7.1] - 2026-08-01

### Features 🎉

- feat(students-dialog):  Add custom tooltips ([069b757](https://github.com/nicopasla/better-intra/commit/069b757))
- feat(marks): add star total badge to projects label on own profile ([4cdcf32](https://github.com/nicopasla/better-intra/commit/4cdcf32))

### Bug fixes 🐛

- fix(campus): dedupe campus data loads and drop _clusters.json fallback ([36c3868](https://github.com/nicopasla/better-intra/commit/36c3868))
- fix(profile): exclude freeze card from shortcut buttons container selection ([3de0efd](https://github.com/nicopasla/better-intra/commit/3de0efd))
- fix(students-dialog): replace string includes with normalization in filter logic ([e20dccf](https://github.com/nicopasla/better-intra/commit/e20dccf))
- fix(students-dialog): reset visible count on filter toggle and search input ([169ea4a](https://github.com/nicopasla/better-intra/commit/169ea4a))
- fix(config): update package.json import syntax and resolve paths using import.meta.dirname ([ff7c6af](https://github.com/nicopasla/better-intra/commit/ff7c6af))

### Maintenance 🧹

- chore(students): split dialog module into folder ([b85adce](https://github.com/nicopasla/better-intra/commit/b85adce))

## [1.7.0] - 2026-08-01

### Features 🎉

- feat(profile): add star total badge to marks section ([0b0285e](https://github.com/nicopasla/better-intra/commit/0b0285e))
- feat(logtime): enhance logtime UI with theme-based button views and new SVG icons ([fbd0376](https://github.com/nicopasla/better-intra/commit/fbd0376))
- feat(projects-sort): refactor sorting UI to use buttons with icons and theme support ([a6e062b](https://github.com/nicopasla/better-intra/commit/a6e062b))
- feat(students-dialog): enhance student entry display with new badges and filters ([0d1faa7](https://github.com/nicopasla/better-intra/commit/0d1faa7))
- feat(students): add students dialog with sorting and filtering functionality ([2154a7f](https://github.com/nicopasla/better-intra/commit/2154a7f))

### Bug fixes 🐛

- fix(students-dialog): sort pisciners year dropdown in ascending order ([7a4136f](https://github.com/nicopasla/better-intra/commit/7a4136f))
- fix(projects-sort): update marks header selection to use startsWith ([f3bd06e](https://github.com/nicopasla/better-intra/commit/f3bd06e))
- fix(milestones): reduce border-radius for milestone styles from 16px to 4px ([f1db1ab](https://github.com/nicopasla/better-intra/commit/f1db1ab))
- fix(profile): adjust info card badge layout spacing ([8ec9cfe](https://github.com/nicopasla/better-intra/commit/8ec9cfe))
- fix(theme): refactor theme handling to use getEffectiveTheme for consistency ([4ef9188](https://github.com/nicopasla/better-intra/commit/4ef9188))
- fix(students-dialog): add updated badge styling for student updates ([f633df4](https://github.com/nicopasla/better-intra/commit/f633df4))
- fix(theme): center align alert dialog labels in dark and light themes ([8e0c2ba](https://github.com/nicopasla/better-intra/commit/8e0c2ba))
- fix(hub): refactor gear button rendering and add students button conditionally ([a694d32](https://github.com/nicopasla/better-intra/commit/a694d32))
- fix(theme): add strong, bold, and emphasized text styles for dark theme ([c079851](https://github.com/nicopasla/better-intra/commit/c079851))
- fix: update path selector in setupDaysToggle function ([23a5a93](https://github.com/nicopasla/better-intra/commit/23a5a93))
- fix: update movement definitions and overrides in belgium.json ([d2deaea](https://github.com/nicopasla/better-intra/commit/d2deaea))
- fix: update MI cluster for belgium.json ([369d098](https://github.com/nicopasla/better-intra/commit/369d098))
- fix: update MI cluster for belgium.json ([4649040](https://github.com/nicopasla/better-intra/commit/4649040))
- fix: update MI cluster for belgium.json ([ff0dc2a](https://github.com/nicopasla/better-intra/commit/ff0dc2a))
- fix: seats updated belgium.json ([564de49](https://github.com/nicopasla/better-intra/commit/564de49))
- fix: valid json for Belgium.json ([b2063d1](https://github.com/nicopasla/better-intra/commit/b2063d1))
- fix: revert ([20b3be2](https://github.com/nicopasla/better-intra/commit/20b3be2))
- fix: revert ([7a71ef3](https://github.com/nicopasla/better-intra/commit/7a71ef3))
- fix: Update direction and range for Belgium campus ([2561497](https://github.com/nicopasla/better-intra/commit/2561497))

### Maintenance 🧹

- chore(readme): update Belgium-specific features and add students section ([fb2f000](https://github.com/nicopasla/better-intra/commit/fb2f000))

### Other Changes 🔄

- Update belgium_clusters.json ([e499223](https://github.com/nicopasla/better-intra/commit/e499223))

## [1.6.3] - 2026-07-26

### Features 🎉

- feat(pace): add click toggle on days counter for elapsed/time left ([7f8f8fa](https://github.com/nicopasla/better-intra/commit/7f8f8fa))
- feat(profile): add hover effect and edit label to avatar in modal ([ec676c4](https://github.com/nicopasla/better-intra/commit/ec676c4))
- feat(profile): update avatar section layout and styling in settings modal ([76f31c6](https://github.com/nicopasla/better-intra/commit/76f31c6))
- feat(profile): add alert dialog for file upload errors and validations ([eb44870](https://github.com/nicopasla/better-intra/commit/eb44870))
- feat(profile): add validation for image file type in settings modal upload ([ff115f7](https://github.com/nicopasla/better-intra/commit/ff115f7))
- feat(profile): add file size validation for uploads in settings modal ([1d85bdb](https://github.com/nicopasla/better-intra/commit/1d85bdb))
- feat(profile): enhance profile settings with visual cloud keys and skeleton loading ([129673c](https://github.com/nicopasla/better-intra/commit/129673c))
- feat(profile): implement image upload functionality for profile visuals ([b18fbb6](https://github.com/nicopasla/better-intra/commit/b18fbb6))
- feat(profile): add history management for profile avatar, banner, and background ([92325a8](https://github.com/nicopasla/better-intra/commit/92325a8))

### Bug fixes 🐛

- fix(pace): work on any profile by using direct DOM selector ([fd10a44](https://github.com/nicopasla/better-intra/commit/fd10a44))
- fix(logtime): refactor setupScrollHandlers to return cleanup function and improve event handling ([07c0b50](https://github.com/nicopasla/better-intra/commit/07c0b50))
- fix(readme): update campus file naming convention and add compatibility note ([44cbcc1](https://github.com/nicopasla/better-intra/commit/44cbcc1))
- fix(pace): improve pace polling logic and reset attempts ([093c152](https://github.com/nicopasla/better-intra/commit/093c152))
- fix(readme): restructure install buttons ([925b51e](https://github.com/nicopasla/better-intra/commit/925b51e))
- fix(readme): remove space between install buttons ([99f2397](https://github.com/nicopasla/better-intra/commit/99f2397))
- fix(svg): add fill attribute to chevron-down SVG for better styling ([88457a3](https://github.com/nicopasla/better-intra/commit/88457a3))

## [1.6.2] - 2026-07-25

### Features 🎉

- feat(pace): implement pace tracking feature with weekly visualization ([32a04a6](https://github.com/nicopasla/better-intra/commit/32a04a6))
- feat(transcript): add transcript configuration support for campuses ([91acf68](https://github.com/nicopasla/better-intra/commit/91acf68))
- feat(transcript): add transcript option like on the Intra v2 ([807ea55](https://github.com/nicopasla/better-intra/commit/807ea55))
- feat(cluster-dialog): add totals badge for seat occupancy display ([8774081](https://github.com/nicopasla/better-intra/commit/8774081))
- feat(friend-badge): implement friend button in profile section ([fba59d4](https://github.com/nicopasla/better-intra/commit/fba59d4))

### Bug fixes 🐛

- fix(roulette-stats): improve styling and layout of roulette stats display components ([b58efc1](https://github.com/nicopasla/better-intra/commit/b58efc1))
- fix(roulette-stats): update tooltip text for clarity and adjust success percentage threshold to 70% ([b7163b7](https://github.com/nicopasla/better-intra/commit/b7163b7))
- fix(roulette-stats): add force parameter to profile stats fetch and update tooltip text for clarity ([2762797](https://github.com/nicopasla/better-intra/commit/2762797))
- fix(transcript): ensure campus data is reloaded if not found in cache ([e4ee380](https://github.com/nicopasla/better-intra/commit/e4ee380))
- fix(transcript): integrate theme management for transcript dialog ([2bffe87](https://github.com/nicopasla/better-intra/commit/2bffe87))
- fix(marks): update svgs colors on dark mode ([223b3f1](https://github.com/nicopasla/better-intra/commit/223b3f1))
- fix(profile-card): add responsive styles for info card badges ([01e3a66](https://github.com/nicopasla/better-intra/commit/01e3a66))

### Maintenance 🧹

- chore(images): add scripts to generate and store images for Chrome Web Store ([e48661e](https://github.com/nicopasla/better-intra/commit/e48661e))

### Other Changes 🔄

- docs(readme): update cluster features and add transcript download option ([424998f](https://github.com/nicopasla/better-intra/commit/424998f))

## [1.6.1] - 2026-07-20

### Features 🎉

- feat(map-dialog): add seat count display ([6765aec](https://github.com/nicopasla/better-intra/commit/6765aec))

### Bug fixes 🐛

- fix(render-day-cell): update tooltip formatting for event display ([e80dd22](https://github.com/nicopasla/better-intra/commit/e80dd22))
- fix(render-seat-overlays): update text formatting for seat tip display ([a670951](https://github.com/nicopasla/better-intra/commit/a670951))
- fix(rankings-dialog): remove rankings dialog implementation ([c6111b3](https://github.com/nicopasla/better-intra/commit/c6111b3))
- fix(map-dialog): update text color in map area for better visibility ([a31ad0a](https://github.com/nicopasla/better-intra/commit/a31ad0a))
- fix(heatmap): correct daysDiff calculation using UTC timestamps ([e85d54b](https://github.com/nicopasla/better-intra/commit/e85d54b))
- fix(profile): improve layout for marks display ([56da1d1](https://github.com/nicopasla/better-intra/commit/56da1d1))
- fix(profile): show give-points button on modern info card ([28f17be](https://github.com/nicopasla/better-intra/commit/28f17be))
- fix(shortcuts): shortcuts not opening in new tab ([80b4c7a](https://github.com/nicopasla/better-intra/commit/80b4c7a))

## [1.6.0] - 2026-07-19

### Features 🎉

- feat(hub): add GitHub star and follower counts with SVG icons ([1c5d8dd](https://github.com/nicopasla/better-intra/commit/1c5d8dd))
- feat(profile): replace tracker card with hover popover on badge ([5d08bd2](https://github.com/nicopasla/better-intra/commit/5d08bd2))
- feat(profile): style profile personal info card and add campus flags ([4a335c3](https://github.com/nicopasla/better-intra/commit/4a335c3))
- feat(tracker): implement tracker card with mode selection and progress display ([1081813](https://github.com/nicopasla/better-intra/commit/1081813))
- feat(funding): add GitHub username for sponsorship support ([ccb77c3](https://github.com/nicopasla/better-intra/commit/ccb77c3))
- feat(footer): enhance footer with GitHub follow, star, and sponsor buttons ([e08c3d8](https://github.com/nicopasla/better-intra/commit/e08c3d8))
- feat: replace inline SVGs with imported SVG files for better maintainability ([eac79eb](https://github.com/nicopasla/better-intra/commit/eac79eb))
- feat(hub-settings): add drag to reorder functionality with visual cue ([a14d692](https://github.com/nicopasla/better-intra/commit/a14d692))
- feat(profile): add nav bar custom avatar ([bf51bf3](https://github.com/nicopasla/better-intra/commit/bf51bf3))
- feat(readme): update README with new images and overview ([3b9f1d2](https://github.com/nicopasla/better-intra/commit/3b9f1d2))
- feat(images): remove unused image assets from the project ([74f9f4a](https://github.com/nicopasla/better-intra/commit/74f9f4a))
- feat(map-dialog): refactor cluster dialog with zoom functionality ([649695b](https://github.com/nicopasla/better-intra/commit/649695b))
- feat(logtime): add heatmap calendar view ([d8cc35b](https://github.com/nicopasla/better-intra/commit/d8cc35b))
- feat(logtime): add compact calendar view ([b529e4f](https://github.com/nicopasla/better-intra/commit/b529e4f))
- feat(logtime): add full historical logtime ([c239b0e](https://github.com/nicopasla/better-intra/commit/c239b0e))
- feat(badges): implement badge fetching and initialization logic ([cb0b528](https://github.com/nicopasla/better-intra/commit/cb0b528))
- feat(belgium): add badge configuration for various roles ([3ab371b](https://github.com/nicopasla/better-intra/commit/3ab371b))
- feat(campuses): add Belgium campus configuration ([16ee8a6](https://github.com/nicopasla/better-intra/commit/16ee8a6))
- feat(evaluations): enhance sorting logic and add feedback section ([6722adf](https://github.com/nicopasla/better-intra/commit/6722adf))


### Bug fixes 🐛

- fix(profile): scope align-items center to personal info card only ([2b65232](https://github.com/nicopasla/better-intra/commit/2b65232))
- fix(roulette): update next draw label for clarity ([0425622](https://github.com/nicopasla/better-intra/commit/0425622))
- fix(hub): update radio button styles for setting controls ([4aa9cf8](https://github.com/nicopasla/better-intra/commit/4aa9cf8))
- fix(hub): update reset button icon ([4fb5738](https://github.com/nicopasla/better-intra/commit/4fb5738))
- fix(hub): refactor auto push toggle to use radio buttons for manual and auto sync options ([9e37bf5](https://github.com/nicopasla/better-intra/commit/9e37bf5))
- fix(discord): update connected status color and button styles ([5902e95](https://github.com/nicopasla/better-intra/commit/5902e95))
- fix(hub): replace auto-push swap toggle with clear label-toggle pattern ([4a16fbc](https://github.com/nicopasla/better-intra/commit/4a16fbc))
- fix(profile): adjust button padding in profile card styling ([ce66be3](https://github.com/nicopasla/better-intra/commit/ce66be3))
- fix(campus-flags): update flag insertion logic to replace SVG with flag emoji ([c0dbcad](https://github.com/nicopasla/better-intra/commit/c0dbcad))
- fix(marks): match projects sort select style ([d175613](https://github.com/nicopasla/better-intra/commit/d175613))
- fix(profile): only inject tracker card on homepage ([44a46db](https://github.com/nicopasla/better-intra/commit/44a46db))
- fix(profile): navbar avatar distortion ([6f4ac99](https://github.com/nicopasla/better-intra/commit/6f4ac99))
- fix(heatmap): update tooltip date format ([7d81c9f](https://github.com/nicopasla/better-intra/commit/7d81c9f))
- fix(profile): reset background-size/position/color when toggling to original avatar ([6758339](https://github.com/nicopasla/better-intra/commit/6758339))

## [1.5.4] - 2026-07-16

### Features 🎉

- feat(clusters): enhance cluster SVG caching and occupancy loading ([2e23972](https://github.com/nicopasla/better-intra/commit/2e23972))

### Bug fixes 🐛

- fix(rankings): remove rankings section from documentation ([cffac73](https://github.com/nicopasla/better-intra/commit/cffac73))
- fix(profile): update styles for profile badges ([0a953cc](https://github.com/nicopasla/better-intra/commit/0a953cc))
- fix(rankings): remove rankings leaderboard ([87496b2](https://github.com/nicopasla/better-intra/commit/87496b2))
- fix(rankings): remove piscine months ([fb0c74a](https://github.com/nicopasla/better-intra/commit/fb0c74a))

## [1.5.3] - 2026-07-15

### Features 🎉

- feat(account): implement cloud settings restoration and update UI on login ([4148f4f](https://github.com/nicopasla/better-intra/commit/4148f4f))
- feat(rankings-dialog): enhance ranking display with medal indicators for top ranks ([e939eb6](https://github.com/nicopasla/better-intra/commit/e939eb6))
- feat(profile): add support for banner and background color customization ([2990287](https://github.com/nicopasla/better-intra/commit/2990287))
- feat(toolbar): add button to open Intra in a new tab ([1eefe13](https://github.com/nicopasla/better-intra/commit/1eefe13))

### Bug fixes 🐛

- fix(cluster-dialog):  badge display:none ([8727a9c](https://github.com/nicopasla/better-intra/commit/8727a9c))
- fix(rankings-dialog): adjust overflow behavior and improve layout for better visibility ([eaaeedb](https://github.com/nicopasla/better-intra/commit/eaaeedb))
- fix(sort): add better-intra-sort-host for project sorting and update styles ([e4b76f2](https://github.com/nicopasla/better-intra/commit/e4b76f2))
- fix(seat-overlays): improve rotation calculation for SVG elements ([b1a3599](https://github.com/nicopasla/better-intra/commit/b1a3599))

## [1.5.2] - 2026-07-15

### Features 🎉

- feat(rankings): add rankings dialog and integrate with profile card ([b93292f](https://github.com/nicopasla/better-intra/commit/b93292f))

### Bug fixes 🐛

- fix(calendar): update instructions for adding calendar to Apple Calendar ([cc3d184](https://github.com/nicopasla/better-intra/commit/cc3d184))
- fix(calendar): remove unused sync button and associated SVG import ([6050a3f](https://github.com/nicopasla/better-intra/commit/6050a3f))
- fix(feature-defs): swap logtime and profile entries ([3421482](https://github.com/nicopasla/better-intra/commit/3421482))
- fix(avatar-editor): improve mouse drag positioning with dynamic scaling adjustments ([f0a35d4](https://github.com/nicopasla/better-intra/commit/f0a35d4))
- fix(clusters): enhance seat overlay rendering with dynamic positioning and rotation ([06041e7](https://github.com/nicopasla/better-intra/commit/06041e7))

## [1.5.1] - 2026-07-13

### Features 🎉

- feat(profile): add markers to custom clusters dialog ([7ae5c48](https://github.com/nicopasla/better-intra/commit/7ae5c48))
- feat(clusters): implement cluster dialog ([aed57d1](https://github.com/nicopasla/better-intra/commit/aed57d1))
- feat(clusters): add option to open user profiles in new tab from clusters map ([b912fa4](https://github.com/nicopasla/better-intra/commit/b912fa4))
- feat(friends): add customizable avatar properties for enhanced user experience ([bfa36be](https://github.com/nicopasla/better-intra/commit/bfa36be))
- feat(profile): add avatar customization options including position and scale ([a3e192e](https://github.com/nicopasla/better-intra/commit/a3e192e))

### Bug fixes 🐛

- fix(profile): adjust layout styles for profile modal to improve responsiveness ([b40fc16](https://github.com/nicopasla/better-intra/commit/b40fc16))

## [1.5.0] - 2026-07-12

### Features 🎉

- feat(friends): add friend button with shadow DOM and shared styles ([d6ffb9c](https://github.com/nicopasla/better-intra/commit/d6ffb9c))
- feat: implement caching for event types data retrieval ([bcb9df9](https://github.com/nicopasla/better-intra/commit/bcb9df9))
- feat: update campus data structure and event types integration ([f18c8ff](https://github.com/nicopasla/better-intra/commit/f18c8ff))
- feat: update export to include timestamp ([1042a96](https://github.com/nicopasla/better-intra/commit/1042a96))
- feat(account): implement auto push functionality ([073a2be](https://github.com/nicopasla/better-intra/commit/073a2be))
- feat: implement campus detection ([e094053](https://github.com/nicopasla/better-intra/commit/e094053))
- feat(theme): add new themes: soap, citrus, and neon ([750f88d](https://github.com/nicopasla/better-intra/commit/750f88d))
- feat(campus): implement campus data management and UI components ([b646e2b](https://github.com/nicopasla/better-intra/commit/b646e2b))
- feat(clusters): add campus detection and configuration options ([3dd32d1](https://github.com/nicopasla/better-intra/commit/3dd32d1))
- feat(advancedSettings): add export, import, and reset actions ([1283eee](https://github.com/nicopasla/better-intra/commit/1283eee))
- feat(advancedSettings): add option to open links in new tab and implement related UI changes ([3886720](https://github.com/nicopasla/better-intra/commit/3886720))
- feat(profile): add light themes ([ea1e04c](https://github.com/nicopasla/better-intra/commit/ea1e04c))

### Bug fixes 🐛

- fix(docs): update feature descriptions and privacy policy for clarity and accuracy ([18a727b](https://github.com/nicopasla/better-intra/commit/18a727b))
- fix(api): update WORKER_URL and host_permissions to use api.betterintra.com ([5a4fdee](https://github.com/nicopasla/better-intra/commit/5a4fdee))
- fix(account): update syncToCloud to store last sync timestamp on success ([0a6603b](https://github.com/nicopasla/better-intra/commit/0a6603b))
- fix(visuals): prevent visual updates when profile modal is open and reset original avatar state ([f3545be](https://github.com/nicopasla/better-intra/commit/f3545be))
- fix(profile): update background mode retrieval to use checked input ([69d5749](https://github.com/nicopasla/better-intra/commit/69d5749))
- fix(profile): add styles for profile header badges ([12fa18e](https://github.com/nicopasla/better-intra/commit/12fa18e))
- fix: restore event types configuration in data directory ([1b7b049](https://github.com/nicopasla/better-intra/commit/1b7b049))
- fix: update WORKER_URL to remove trailing slash ([769037d](https://github.com/nicopasla/better-intra/commit/769037d))
- fix(event_types): correct keywords for meet up event type ([58ffdd6](https://github.com/nicopasla/better-intra/commit/58ffdd6))
- fix(hubSettings): rename theme ([8f3f406](https://github.com/nicopasla/better-intra/commit/8f3f406))
- fix(theme): improve theme application logic for non-v3 environments ([af264c8](https://github.com/nicopasla/better-intra/commit/af264c8))
- fix(event_types): correct keywords for meet up event type ([2f48b3d](https://github.com/nicopasla/better-intra/commit/2f48b3d))
- fix(event_types): remove redundant sun event type ([653c4ab](https://github.com/nicopasla/better-intra/commit/653c4ab))
- fix(events): add show all ([39cb9e2](https://github.com/nicopasla/better-intra/commit/39cb9e2))
- fix(popup): change background color of popup root to white for better visibility ([c71d9ec](https://github.com/nicopasla/better-intra/commit/c71d9ec))
- fix(hubSettings): update button text color for better visibility ([a31f3b3](https://github.com/nicopasla/better-intra/commit/a31f3b3))
- fix(logtime): ensure correct date formatting for event grouping and rendering ([d207d1f](https://github.com/nicopasla/better-intra/commit/d207d1f))

### Maintenance 🧹

- chore(campuses): add cluster configuration files for Amman, Antananarivo, Gyeongsan, and Kocaeli ([7d4eb78](https://github.com/nicopasla/better-intra/commit/7d4eb78))
- chore: move donation information to Support section in README ([8dee62c](https://github.com/nicopasla/better-intra/commit/8dee62c))
- chore: update worker URL to new domain ([f58812e](https://github.com/nicopasla/better-intra/commit/f58812e))
- chore(package): add allowScripts configuration for fsevents ([d4b28c2](https://github.com/nicopasla/better-intra/commit/d4b28c2))

### Other Changes 🔄

- refactor(profile): remove PROFILE_SLOTS_REDIRECTION and update related logic ([caaffbb](https://github.com/nicopasla/better-intra/commit/caaffbb))
- refactor: remove CLUSTERS_CAMPUS_AUTO from configuration ([dc726ac](https://github.com/nicopasla/better-intra/commit/dc726ac))
- Create CNAME ([ae4aa53](https://github.com/nicopasla/better-intra/commit/ae4aa53))
- Delete CNAME ([bd40f80](https://github.com/nicopasla/better-intra/commit/bd40f80))
- Create CNAME ([c0703c1](https://github.com/nicopasla/better-intra/commit/c0703c1))
- docs(README): add donation information and support link ([449f347](https://github.com/nicopasla/better-intra/commit/449f347))
- Add Ko-fi username to FUNDING.yml ([844f9ac](https://github.com/nicopasla/better-intra/commit/844f9ac))

## [1.4.1] - 2026-07-09

### Features 🎉

- feat(profile): add avatar decoration option ([478b1c7](https://github.com/nicopasla/better-intra/commit/478b1c7))
- feat(profile): add avatar background color configuration ([fc8f1a3](https://github.com/nicopasla/better-intra/commit/fc8f1a3))
- feat(logtime): add event start time to tooltip ([5a02346](https://github.com/nicopasla/better-intra/commit/5a02346))
- feat(roulette): enhance UI for roulette stats and evaluations ([9b3bd32](https://github.com/nicopasla/better-intra/commit/9b3bd32))

### Bug fixes 🐛

- fix(calendar): add calendar sync token and events hash to configuration ([b948a6b](https://github.com/nicopasla/better-intra/commit/b948a6b))
- fix(logtime): adjust day-cell hover effect and enhance tooltip styling ([428cedf](https://github.com/nicopasla/better-intra/commit/428cedf))
- fix(logtime): improve day-cell hover effects and tooltip positioning ([edd02d7](https://github.com/nicopasla/better-intra/commit/edd02d7))

### Maintenance 🧹

- chore(docs): update README ([bf3aca3](https://github.com/nicopasla/better-intra/commit/bf3aca3))
- chore(docs): update CHROME_LISTING ([5980220](https://github.com/nicopasla/better-intra/commit/5980220))

## [1.4.0] - 2026-07-09

### Features 🎉

- feat(calendar): add QR code for calendar subscription ([753c3a5](https://github.com/nicopasla/better-intra/commit/753c3a5))
- feat: add calendar sync with ICS subscription ([a9c6d5e](https://github.com/nicopasla/better-intra/commit/a9c6d5e))
- feat(logtime): show subscribed events in logtime calendar ([99621d9](https://github.com/nicopasla/better-intra/commit/99621d9))
- feat(profile): add project badges ([de40b50](https://github.com/nicopasla/better-intra/commit/de40b50))
- feat: add evaluation stats ([ce22c78](https://github.com/nicopasla/better-intra/commit/ce22c78))

### Bug fixes 🐛

- fix(logtime): show calendar before laoding events ([e552cca](https://github.com/nicopasla/better-intra/commit/e552cca))
- fix(config): add missing cloud config keys ([33e3535](https://github.com/nicopasla/better-intra/commit/33e3535))

## [1.3.2] - 2026-07-07

### Features 🎉

- feat(svg): update SVG assets and remove unused icons ([48e0559](https://github.com/nicopasla/better-intra/commit/48e0559))

### Bug fixes 🐛

- fix(about): update color classes and improve layout for better UI/UX ([d1e2e92](https://github.com/nicopasla/better-intra/commit/d1e2e92))
- fix(profile): prevent unnecessary updates during profile initialization ([e49a2e2](https://github.com/nicopasla/better-intra/commit/e49a2e2))
- fix(profile): improve marks fetching and enhance existing marks functionality ([fb5b73d](https://github.com/nicopasla/better-intra/commit/fb5b73d))

### Other Changes 🔄

- refactor(account): remove sync toggle functionality and clean up related code ([627b46a](https://github.com/nicopasla/better-intra/commit/627b46a))
- refactor(hub): auto-save hub settings locally, replace Save & Reload with Reload ([6808bf6](https://github.com/nicopasla/better-intra/commit/6808bf6))

## [1.3.1] - 2026-07-06

### Features 🎉

- feat(profile): add shortcut buttons for quick access to user-related links ([14574e4](https://github.com/nicopasla/better-intra/commit/14574e4))
- feat(roulette): embed roulette inside PROJECTS card on other profiles ([48d56ac](https://github.com/nicopasla/better-intra/commit/48d56ac))

### Bug fixes 🐛

- fix(profile): refactor profile initialization ([34d59bb](https://github.com/nicopasla/better-intra/commit/34d59bb))
- fix(profile): streamline seat badge styling and layout adjustments ([093432f](https://github.com/nicopasla/better-intra/commit/093432f))
- fix(profile): update badge styles for improved theming and consistency ([634fea7](https://github.com/nicopasla/better-intra/commit/634fea7))
- fix(profile): enhance badge population logic for stats polling ([69897e6](https://github.com/nicopasla/better-intra/commit/69897e6))
- fix(profile): adjust layout for pisciners with only wallet and evaluations points ([b10d2a4](https://github.com/nicopasla/better-intra/commit/b10d2a4))
- fix(images): update logtime and profile images ([70db934](https://github.com/nicopasla/better-intra/commit/70db934))

### Maintenance 🧹

- chore(docs): remove outdated image files ([41d35fb](https://github.com/nicopasla/better-intra/commit/41d35fb))

## [1.3.0] - 2026-07-06

### Features 🎉

- feat(discord): redesign discord ui settings panel ([72172d5](https://github.com/nicopasla/better-intra/commit/72172d5))
- feat(profile): add option to disable new info card ([419a9bd](https://github.com/nicopasla/better-intra/commit/419a9bd))
- feat(profile): redesign the bar under the level ([9a70ebd](https://github.com/nicopasla/better-intra/commit/9a70ebd))
- feat(theme): add 13 themes to customize profile ([70c9cfa](https://github.com/nicopasla/better-intra/commit/70c9cfa))
- feat(profile): open shop link when clicking money badge ([dfd95da](https://github.com/nicopasla/better-intra/commit/dfd95da))

### Bug fixes 🐛

- fix(profile): remove wave effect ([ff22c2a](https://github.com/nicopasla/better-intra/commit/ff22c2a))
- fix(logtime): remove wave effect ([0f2c47a](https://github.com/nicopasla/better-intra/commit/0f2c47a))
- fix(profile): dropdown menu background ([4fbe652](https://github.com/nicopasla/better-intra/commit/4fbe652))
- fix(visuals): wait for intra to load ([87bac78](https://github.com/nicopasla/better-intra/commit/87bac78))
- fix(config): add 'correction' option to FRIENDS_SORT_MODE ([10b7604](https://github.com/nicopasla/better-intra/commit/10b7604))
- fix(profile): increase font size for profile card header percentage ([11f4d3e](https://github.com/nicopasla/better-intra/commit/11f4d3e))
- fix(profile): update seat badge styling to prevent text overflow ([c32c482](https://github.com/nicopasla/better-intra/commit/c32c482))
- fix(profile): adjust badge padding and update badge insertion order ([936cb85](https://github.com/nicopasla/better-intra/commit/936cb85))
- fix(profile): remove redundant background style from badge ([f846c6b](https://github.com/nicopasla/better-intra/commit/f846c6b))
- fix(profile): enhance seat badge functionality and styling ([519a5b1](https://github.com/nicopasla/better-intra/commit/519a5b1))
- fix(profile): update seat badge styling ([428019a](https://github.com/nicopasla/better-intra/commit/428019a))

### Maintenance 🧹

- chore(vite): remove warnings ([badcd83](https://github.com/nicopasla/better-intra/commit/badcd83))
- chore(release): update version to 1.3.0 ([7bd075d](https://github.com/nicopasla/better-intra/commit/7bd075d))
  
  
### Other Changes 🔄

- docs(nav): improve navigation styling for better responsiveness and overflow handling ([f91e4e2](https://github.com/nicopasla/better-intra/commit/f91e4e2))
- docs(CHROME_LISTING): enhance profile section with theme presets and update cloud sync instructions ([ec98a12](https://github.com/nicopasla/better-intra/commit/ec98a12))
- docs(README): update profile features and settings sections for clarity and detail ([bd14bdc](https://github.com/nicopasla/better-intra/commit/bd14bdc))
- docs(privacy): update caching method for friend user IDs and online status ([2c2cedd](https://github.com/nicopasla/better-intra/commit/2c2cedd))

## [1.2.5] - 2026-06-29

### Features 🎉

- feat(milestones): update design for finished milestones ([d119252](https://github.com/nicopasla/better-intra/commit/d119252))
- feat(friends): udpate medals ([8417b98](https://github.com/nicopasla/better-intra/commit/8417b98))

### Bug fixes 🐛

- fix(milestones): remove overflow ([ccbf6ca](https://github.com/nicopasla/better-intra/commit/ccbf6ca))
- fix(marks): fetch new outstanding when count change ([40c0739](https://github.com/nicopasla/better-intra/commit/40c0739))
- fix(evaluations): add another phrasing ([bc72906](https://github.com/nicopasla/better-intra/commit/bc72906))
- fix(discord): change how discord is enabled ([7477b17](https://github.com/nicopasla/better-intra/commit/7477b17))

## [1.2.4] - 2026-06-28

### Features 🎉

- feat(discord): 42 API health check when testing ([288121a](https://github.com/nicopasla/better-intra/commit/288121a))
- feat(profile): custom achievements card ([3dc4f79](https://github.com/nicopasla/better-intra/commit/3dc4f79))
- feat(profile): add pending evaluations card with sort toggle ([d28c84b](https://github.com/nicopasla/better-intra/commit/d28c84b))
- feat(account): broken token detection, alerts, and reconnect flow ([8f8a651](https://github.com/nicopasla/better-intra/commit/8f8a651))
- feat(friends): show broken token warning on friends button ([e721951](https://github.com/nicopasla/better-intra/commit/e721951))
- feat: show v2 warning banner on old profile homepage ([af3a566](https://github.com/nicopasla/better-intra/commit/af3a566))
- feat(friends): show custom profile avatars in friends list with click-to-toggle ([515ddda](https://github.com/nicopasla/better-intra/commit/515ddda))

### Bug fixes 🐛

- fix(discord): store discord quiet hours timezone ([ba85705](https://github.com/nicopasla/better-intra/commit/ba85705))
- fix(layout): restrict card reordering to own profile ([3f6e7ff](https://github.com/nicopasla/better-intra/commit/3f6e7ff))
- fix(profile): fix achievements card layout ([1052e4d](https://github.com/nicopasla/better-intra/commit/1052e4d))
- fix(marks): re-apply enhancement on tab switch-back ([1ca171a](https://github.com/nicopasla/better-intra/commit/1ca171a))
- fix(account): await onSuccess callback and retry settings fetch after reconnect ([b6508cb](https://github.com/nicopasla/better-intra/commit/b6508cb))
- fix: formattting roulette countdown ([82d17ed](https://github.com/nicopasla/better-intra/commit/82d17ed))

### Maintenance 🧹

- chore(docs): fix changelog link ([46ad5aa](https://github.com/nicopasla/better-intra/commit/46ad5aa))
- chore(docs): repo to github icon ([11daaf1](https://github.com/nicopasla/better-intra/commit/11daaf1))
- chore(docs): add changelog ([015068b](https://github.com/nicopasla/better-intra/commit/015068b))
- chore: add robots.txt ([baec1cb](https://github.com/nicopasla/better-intra/commit/baec1cb))
- chore: add google search meta tag ([a14ba8c](https://github.com/nicopasla/better-intra/commit/a14ba8c))
- chore: update PRIVACY ([618fe5f](https://github.com/nicopasla/better-intra/commit/618fe5f))

## [1.2.3] - 2026-06-21

### Features 🎉

- feat(marks): precise date sorting, absolute date display, and layout restructure ([ab0916d](https://github.com/nicopasla/better-intra/commit/ab0916d))
- feat(marks): show outstanding stars on other profiles and cache locally ([9cbf554](https://github.com/nicopasla/better-intra/commit/9cbf554))
- feat(discord): added quiet hours settings ([a339137](https://github.com/nicopasla/better-intra/commit/a339137))
- feat(profile): add Thursday Roulette card with live countdown ([8ac56cb](https://github.com/nicopasla/better-intra/commit/8ac56cb))

### Bug fixes 🐛

- fix(evaluations): remove broken browser notifications ([de47a06](https://github.com/nicopasla/better-intra/commit/de47a06))

### Maintenance 🧹

- chore(docs): update README ([b7d3022](https://github.com/nicopasla/better-intra/commit/b7d3022))
- chore: update subproject commit reference in better-intra-worker ([be265fd](https://github.com/nicopasla/better-intra/commit/be265fd))
- chore: update subproject commit reference in better-intra-worker ([219e174](https://github.com/nicopasla/better-intra/commit/219e174))

## [1.2.2] - 2026-06-18

### Features 🎉

- feat(marks): show outstanding project stars ([ae4fbdd](https://github.com/nicopasla/better-intra/commit/ae4fbdd))
- feat(marks): use dynamic cursus ID from profile-v3 dropdown instead of hardcoded 21 ([5e8de90](https://github.com/nicopasla/better-intra/commit/5e8de90))

### Bug fixes 🐛

- fix(marks): only show ongoing projects when there some ([ef8a99f](https://github.com/nicopasla/better-intra/commit/ef8a99f))

## [1.2.1] - 2026-06-17

### Features 🎉

- feat(profile): add projects sort dropdown with toggleable name/date ordering ([8aacf31](https://github.com/nicopasla/better-intra/commit/8aacf31))
- feat(profile): replace moulinette image on project pages with custom robot icons ([ea554d0](https://github.com/nicopasla/better-intra/commit/ea554d0))
- feat(profile): redirect per-project defense subscription links to the correct slots page ([2e8b460](https://github.com/nicopasla/better-intra/commit/2e8b460))

### Bug fixes 🐛

- fix(visuals): show other user's theme colors and logtime emojis even when they have no custom images ([3501825](https://github.com/nicopasla/better-intra/commit/3501825))

### Maintenance 🧹

- chore: update CHROME_LISTING ([2320b3b](https://github.com/nicopasla/better-intra/commit/2320b3b))
- chore: update AGENTS ([a954310](https://github.com/nicopasla/better-intra/commit/a954310))

## [1.2.0] - 2026-06-16

### Features 🎉

- feat: centralized css import via shared-styles.ts ([3bce0f8](https://github.com/nicopasla/better-intra/commit/3bce0f8))
- feat: added tests files ([729a437](https://github.com/nicopasla/better-intra/commit/729a437))
- feat: added dark theme to the evaluations points dialog ([b0c0c13](https://github.com/nicopasla/better-intra/commit/b0c0c13))
- feat: added freeze info on profile ([16f05f2](https://github.com/nicopasla/better-intra/commit/16f05f2))
- feat: added evaluations notifications ([c68133e](https://github.com/nicopasla/better-intra/commit/c68133e))
- feat: add pages docs ([43d37e7](https://github.com/nicopasla/better-intra/commit/43d37e7))
- feat(marks) change where date is displayed ([3605aa2](https://github.com/nicopasla/better-intra/commit/3605aa2))
- feat(marks): add sorting setting ([03baa17](https://github.com/nicopasla/better-intra/commit/03baa17))
- feat(visuals): add cache for images ([c3dfdff](https://github.com/nicopasla/better-intra/commit/c3dfdff))
- feat(hub): add cloud disabled visuals ([d83fb7b](https://github.com/nicopasla/better-intra/commit/d83fb7b))
- feat(discord): add connect to discord button with OAuth2 ([42da46e](https://github.com/nicopasla/better-intra/commit/42da46e))
- feat(evaluations): add browser test notifications ([15d64aa](https://github.com/nicopasla/better-intra/commit/15d64aa))

### Bug fixes 🐛

- fix(background): norme ([7011c92](https://github.com/nicopasla/better-intra/commit/7011c92))
- fix(visuals): norme ([429deb8](https://github.com/nicopasla/better-intra/commit/429deb8))
- fix(freeze): remove TS issues ([564225c](https://github.com/nicopasla/better-intra/commit/564225c))
- fix(config): add DATA_CACHE ([f4e33d2](https://github.com/nicopasla/better-intra/commit/f4e33d2))
- fix(logtime): add config guard ([d49902b](https://github.com/nicopasla/better-intra/commit/d49902b))
- fix(visuals): background disappearing ([80b8fc2](https://github.com/nicopasla/better-intra/commit/80b8fc2))
- fix(freeze, marks): remove cached sessionStorage value ([fc171cd](https://github.com/nicopasla/better-intra/commit/fc171cd))
- fix(logtime): load listener leak ([fa87dc5](https://github.com/nicopasla/better-intra/commit/fa87dc5))
- fix(freeze): add console warn ([2c302e5](https://github.com/nicopasla/better-intra/commit/2c302e5))
- fix(account, config): whitelist instead of blacklist keys ([1a9abe2](https://github.com/nicopasla/better-intra/commit/1a9abe2))
- fix(clusters): remove redundant bodyObserver ([7e4ed8a](https://github.com/nicopasla/better-intra/commit/7e4ed8a))
- fix(package): change chrome watch to the proper folder ([f04e435](https://github.com/nicopasla/better-intra/commit/f04e435))
- fix(manifests): host_permissions with trailing slash ([4c6a323](https://github.com/nicopasla/better-intra/commit/4c6a323))
- fix(main): strips token from URL ([78cbaab](https://github.com/nicopasla/better-intra/commit/78cbaab))
- fix(visuals): stale fetch guard with fetchLogin ([8e86014](https://github.com/nicopasla/better-intra/commit/8e86014))
- fix(background): add console warn for catch blocks ([de69a4c](https://github.com/nicopasla/better-intra/commit/de69a4c))
- fix(milestone): fix memory leak ([e00d587](https://github.com/nicopasla/better-intra/commit/e00d587))
- fix(marks): remove permanent initialized flag ([de6b562](https://github.com/nicopasla/better-intra/commit/de6b562))
- fix(freeze, marks): TOCTOU race with token event ([62b8a9b](https://github.com/nicopasla/better-intra/commit/62b8a9b))
- fix(clusters, hub): cleanup intervals and observers on pagehide ([50b747e](https://github.com/nicopasla/better-intra/commit/50b747e))
- fix(main): isolate feature init errors so one failure doesn't block others ([6f757c1](https://github.com/nicopasla/better-intra/commit/6f757c1))
- fix(config): guard auto-JSON-parse and fix hub storage format ([3fbf06d](https://github.com/nicopasla/better-intra/commit/3fbf06d))
- fix(visuals): reset isFetching after cloud fetch completes or fails ([478ef16](https://github.com/nicopasla/better-intra/commit/478ef16))
- fix(background): guard against native array corruption ([4a1fe0f](https://github.com/nicopasla/better-intra/commit/4a1fe0f))
- fix: avatar loading timeout ([dab89ca](https://github.com/nicopasla/better-intra/commit/dab89ca))
- fix: hovering in the dropdown menu ([29a854c](https://github.com/nicopasla/better-intra/commit/29a854c))
- fix: remove glow effect ([8d20135](https://github.com/nicopasla/better-intra/commit/8d20135))
- fix: add button not appearing on certain profiles ([c992f2a](https://github.com/nicopasla/better-intra/commit/c992f2a))
- fix: marks font size ([9599bc4](https://github.com/nicopasla/better-intra/commit/9599bc4))
- fix(hub): fix disabled states for disabled functions ([3e8d106](https://github.com/nicopasla/better-intra/commit/3e8d106))
- fix(shortcuts): MultationObserver was not firing up ([252b4fd](https://github.com/nicopasla/better-intra/commit/252b4fd))
- fix: Discord card ui styling ([a8a0aff](https://github.com/nicopasla/better-intra/commit/a8a0aff))
- fix(logtime): show 'No data' for days with no data ([2198a29](https://github.com/nicopasla/better-intra/commit/2198a29))
- fix(hub): remove greyout content when enabling function ([51b5a4b](https://github.com/nicopasla/better-intra/commit/51b5a4b))
- fix(discord): show status on the left of the button ([d9c85fc](https://github.com/nicopasla/better-intra/commit/d9c85fc))
- fix(discord): remove old config and show full discordId ([82ee9b8](https://github.com/nicopasla/better-intra/commit/82ee9b8))
- fix(marks): format date correctly ([5185311](https://github.com/nicopasla/better-intra/commit/5185311))

### Maintenance 🧹

- chore(release): update version to 1.2.0 ([d2c85c3](https://github.com/nicopasla/better-intra/commit/d2c85c3))
- chore: update dependencies ([68642fe](https://github.com/nicopasla/better-intra/commit/68642fe))
- chore: update subproject commit reference in better-intra-worker ([c44b7e6](https://github.com/nicopasla/better-intra/commit/c44b7e6))
- chore(crypto): export hashLogin to a new file ([83c221a](https://github.com/nicopasla/better-intra/commit/83c221a))
- chore(selectors): constants replace 13 inline litterals ([d52b9b4](https://github.com/nicopasla/better-intra/commit/d52b9b4))
- chore(tests): new tests for marks ([39a3c17](https://github.com/nicopasla/better-intra/commit/39a3c17))
- chore(tests): setup tests ([8e6dcc7](https://github.com/nicopasla/better-intra/commit/8e6dcc7))
- chore(marks): refactor to multiple helpers ([6bf8a62](https://github.com/nicopasla/better-intra/commit/6bf8a62))
- chore: update AGENTS ([527438c](https://github.com/nicopasla/better-intra/commit/527438c), [bff1447](https://github.com/nicopasla/better-intra/commit/bff1447), [7eab396](https://github.com/nicopasla/better-intra/commit/7eab396), [7361c40](https://github.com/nicopasla/better-intra/commit/7361c40))
- chore: change evaluations default ([a8d338c](https://github.com/nicopasla/better-intra/commit/a8d338c))
- chore: update README ([528e152](https://github.com/nicopasla/better-intra/commit/528e152), [581f441](https://github.com/nicopasla/better-intra/commit/581f441))
- chore: update PRIVACY ([9c59593](https://github.com/nicopasla/better-intra/commit/9c59593))
- chore: update DEVELOPMENT ([9716c80](https://github.com/nicopasla/better-intra/commit/9716c80))
- chore: add CHROME_LISTING ([949444f](https://github.com/nicopasla/better-intra/commit/949444f))
- chore: remove old import ([72bfe37](https://github.com/nicopasla/better-intra/commit/72bfe37))
- chore: remove as_evaluated ([de6c724](https://github.com/nicopasla/better-intra/commit/de6c724))
- chore: remove dead code ([7b9c487](https://github.com/nicopasla/better-intra/commit/7b9c487))
- chore(discord): add discord warning for auto-join server ([4a89b74](https://github.com/nicopasla/better-intra/commit/4a89b74))

### Other Changes 🔄

- docs: title and releases tab ([08e31a3](https://github.com/nicopasla/better-intra/commit/08e31a3))
- docs: footer and more plugins ([1e29742](https://github.com/nicopasla/better-intra/commit/1e29742))
- docs: add repo link and make images open ([9b78adb](https://github.com/nicopasla/better-intra/commit/9b78adb))
- docs: update theme ([838fa75](https://github.com/nicopasla/better-intra/commit/838fa75))
- docs: render github page from root ([d27a629](https://github.com/nicopasla/better-intra/commit/d27a629))
- docs: switch to Jekyll ([dd41815](https://github.com/nicopasla/better-intra/commit/dd41815))
- chore: migrate inner html to lit ([91e7240](https://github.com/nicopasla/better-intra/commit/91e7240))

## [1.1.5] - 2026-06-11

### Bug fixes 🐛

- fix: fix overflow of the select button ([4ba94cc](https://github.com/nicopasla/better-intra/commit/4ba94cc))
- fix: remove inner.html ([499db39](https://github.com/nicopasla/better-intra/commit/499db39))

### Maintenance 🧹

- chore: change back action to v2 ([0728e3a](https://github.com/nicopasla/better-intra/commit/0728e3a))
- chore: specified timeout for action ([47883d0](https://github.com/nicopasla/better-intra/commit/47883d0))

## [1.1.4] - 2026-06-10

### Features 🎉

- feat: new option to hide the friends feature ([c576da0](https://github.com/nicopasla/better-intra/commit/c576da0))
- feat: add medals to top levels friends ([c94c519](https://github.com/nicopasla/better-intra/commit/c94c519))
- feat: make the friends button bigger ([620e43c](https://github.com/nicopasla/better-intra/commit/620e43c))
- feat: added add friend button ([013a6b1](https://github.com/nicopasla/better-intra/commit/013a6b1))
- feat: bigger marks section and grid for ongoing projects ([3438b4c](https://github.com/nicopasla/better-intra/commit/3438b4c))

### Bug fixes 🐛

- fix: fixed dropdown filter style ([025260a](https://github.com/nicopasla/better-intra/commit/025260a))
- fix: updateUI was blocked by the friends fetch await ([ea06799](https://github.com/nicopasla/better-intra/commit/ea06799))

## [1.1.3] - 2026-06-09

### Features 🎉

- feat: added marks finished projects inside the projects card ([2f40b23](https://github.com/nicopasla/better-intra/commit/2f40b23))

### Bug fixes 🐛

- fix: revert timeout for shortcuts ([a0a80ce](https://github.com/nicopasla/better-intra/commit/a0a80ce))

### Maintenance 🧹

- chore: proper organization of some features ([6a2107c](https://github.com/nicopasla/better-intra/commit/6a2107c))

## [1.1.2] - 2026-06-08

### Features 🎉

- feat: updated events filtering ([2beeefe](https://github.com/nicopasla/better-intra/commit/2beeefe))
- feat: option to hide the 'Important links' ([64654cf](https://github.com/nicopasla/better-intra/commit/64654cf))

### Bug fixes 🐛

- fix: removed FRIENDS_DATA_CACHE from being push to the  KV ([53cbabb](https://github.com/nicopasla/better-intra/commit/53cbabb))
- fix: updated description of the friends feature ([aa9cd3d](https://github.com/nicopasla/better-intra/commit/aa9cd3d))
- fix: emoji limit in logtime was fixed to only one emoji ([bd88626](https://github.com/nicopasla/better-intra/commit/bd88626))
- fix: updated color for the select event button ([66d2cf8](https://github.com/nicopasla/better-intra/commit/66d2cf8))
- fix: added some top/bottom padding to the shortcuts ([0de5ca7](https://github.com/nicopasla/better-intra/commit/0de5ca7))
- fix: hide shortcuts seperator when there 0 shortcuts ([989154b](https://github.com/nicopasla/better-intra/commit/989154b))
- fix: changed formating of last active timestamp ([1a747ae](https://github.com/nicopasla/better-intra/commit/1a747ae))
- fix: added back colored links ([db21be7](https://github.com/nicopasla/better-intra/commit/db21be7))

### Maintenance 🧹

- chore: update subproject commit reference in better-intra-worker ([456139b](https://github.com/nicopasla/better-intra/commit/456139b))
- chore: improve clusters buttons layout ([1a7a89c](https://github.com/nicopasla/better-intra/commit/1a7a89c))
- chore: formatting ([f39d57f](https://github.com/nicopasla/better-intra/commit/f39d57f))

## [1.1.1] - 2026-06-08

### Features 🎉

- feat: add drag and drop to the shortcuts section ([96b6227](https://github.com/nicopasla/better-intra/commit/96b6227))
- feat: auto-pull of friends and settings after connection ([5f529a7](https://github.com/nicopasla/better-intra/commit/5f529a7))
- feat: added Chrome Web Store link ([b5e6d91](https://github.com/nicopasla/better-intra/commit/b5e6d91))
- feat: updated light mode ([d0a9c19](https://github.com/nicopasla/better-intra/commit/d0a9c19))
- feat: add reconnect flow and add connect button to the friends panel ([9a1cc0f](https://github.com/nicopasla/better-intra/commit/9a1cc0f))
- feat: add local cache and last active connection label ([45d5500](https://github.com/nicopasla/better-intra/commit/45d5500))

### Bug fixes 🐛

- fix: layout not working after changes in logtime ([1e4d814](https://github.com/nicopasla/better-intra/commit/1e4d814))
- fix: updated colors for the level ([98a8adf](https://github.com/nicopasla/better-intra/commit/98a8adf))
- fix: render colors differently for dark theme ([6ff3641](https://github.com/nicopasla/better-intra/commit/6ff3641))
- fix: the personnal color was used for others profile percentage ([53696c5](https://github.com/nicopasla/better-intra/commit/53696c5))
- fix: change badges style ([d9f4115](https://github.com/nicopasla/better-intra/commit/d9f4115))
- fix: project button hovering ([27b49f8](https://github.com/nicopasla/better-intra/commit/27b49f8))
- fix: change apparence of delete button and add confirmation prompt ([294a0e7](https://github.com/nicopasla/better-intra/commit/294a0e7))
- fix: update svg selector ([19eb8c0](https://github.com/nicopasla/better-intra/commit/19eb8c0))
- fix: fill empty clusters posts dark ([b34f2ad](https://github.com/nicopasla/better-intra/commit/b34f2ad))
- fix: theme was not applying to the friends panel ([21f5873](https://github.com/nicopasla/better-intra/commit/21f5873))
- fix: update default card order ([63c5810](https://github.com/nicopasla/better-intra/commit/63c5810))
- fix: update hover color for buttons and inputs ([7bad8c5](https://github.com/nicopasla/better-intra/commit/7bad8c5))
- fix: update milestone selector ([f958760](https://github.com/nicopasla/better-intra/commit/f958760))
- fix: remove borders around elements ([286dc57](https://github.com/nicopasla/better-intra/commit/286dc57))

### Maintenance 🧹

- chore: update subproject commit reference in better-intra-worker ([6c17eae](https://github.com/nicopasla/better-intra/commit/6c17eae))
- chore: add new drag and drop to the README ([3b4d17b](https://github.com/nicopasla/better-intra/commit/3b4d17b))
- chore: update profile modal ([02c56d6](https://github.com/nicopasla/better-intra/commit/02c56d6))
- chore: remove friends and account screenshot section ([b24fb8f](https://github.com/nicopasla/better-intra/commit/b24fb8f))
- chore: update README to latest features ([1187975](https://github.com/nicopasla/better-intra/commit/1187975))
- chore: remove outdated images ([71317d4](https://github.com/nicopasla/better-intra/commit/71317d4))
- chore: update subproject commit reference in better-intra-worker ([2051b0d](https://github.com/nicopasla/better-intra/commit/2051b0d))
- chore: add images fro Chrome store ([e879cf0](https://github.com/nicopasla/better-intra/commit/e879cf0))
- chore: update description of manifests ([81283dc](https://github.com/nicopasla/better-intra/commit/81283dc))
- chore: add STORE_LISTING for Chrome listing ([e19dda1](https://github.com/nicopasla/better-intra/commit/e19dda1))
- chore: add PRIVACY file ([43d315b](https://github.com/nicopasla/better-intra/commit/43d315b))
- chore: add DEVELOPMENT file ([5b124e0](https://github.com/nicopasla/better-intra/commit/5b124e0))
- chore: add AGENTS file ([31b4f94](https://github.com/nicopasla/better-intra/commit/31b4f94))

### Other Changes 🔄

- refactor(hub): upgrade settings hub layout ([2c9fb8e](https://github.com/nicopasla/better-intra/commit/2c9fb8e))
- refactor(logtime): migrated some parts of logtime to Daisyui ([de08ee7](https://github.com/nicopasla/better-intra/commit/de08ee7))

## [1.1.0] - 2026-06-04

### Features 🎉

- feat: add new friends menu to track your friends stats ([23427fe](https://github.com/nicopasla/better-intra/commit/23427fe))
- feat: add new icon menu for the account settings ([836973b](https://github.com/nicopasla/better-intra/commit/836973b))
- feat: add basic icon ([4c0a89c](https://github.com/nicopasla/better-intra/commit/4c0a89c))
- feat: add pool month ([2b79117](https://github.com/nicopasla/better-intra/commit/2b79117))

### Bug fixes 🐛

- fix: update old daisyui var ([1d02eec](https://github.com/nicopasla/better-intra/commit/1d02eec))
- fix: remove friends cache ([aea2e98](https://github.com/nicopasla/better-intra/commit/aea2e98))
- fix: updated rainbow animations to be less catchy ([3d0c5e5](https://github.com/nicopasla/better-intra/commit/3d0c5e5))
- fix: input focus after adding a friend ([5a03782](https://github.com/nicopasla/better-intra/commit/5a03782))
- fix: remove console log and add pollTimer ([b7b1cc3](https://github.com/nicopasla/better-intra/commit/b7b1cc3))
- fix: export only once INTRA_FONT ([aee447c](https://github.com/nicopasla/better-intra/commit/aee447c))
- fix: refactor to fix ts issues ([25534a9](https://github.com/nicopasla/better-intra/commit/25534a9))
- fix: remove console log ([2e76d45](https://github.com/nicopasla/better-intra/commit/2e76d45))
- fix: remove strict type errors ([f95f19f](https://github.com/nicopasla/better-intra/commit/f95f19f))
- fix: add console errors when syncMyVisuals fail ([71cf18b](https://github.com/nicopasla/better-intra/commit/71cf18b))
- fix: improve observer in profile main ([f20a139](https://github.com/nicopasla/better-intra/commit/f20a139))

### Maintenance 🧹

- chore: remove account tab ([532fa08](https://github.com/nicopasla/better-intra/commit/532fa08))
- chore: remove tests ([2b46c3f](https://github.com/nicopasla/better-intra/commit/2b46c3f))
- chore: remove handleTestConnection ([17a1a5d](https://github.com/nicopasla/better-intra/commit/17a1a5d))
- chore: refactor shortcut export ([82efc6c](https://github.com/nicopasla/better-intra/commit/82efc6c))
- chore: refactor and delete testing functions ([b1a5f80](https://github.com/nicopasla/better-intra/commit/b1a5f80))
- chore: remove background.ts ([4b11b7d](https://github.com/nicopasla/better-intra/commit/4b11b7d))

## [1.0.9] - 2026-06-03

### Features 🎉

- feat: changed dark mode color ([b526d8b](https://github.com/nicopasla/better-intra/commit/b526d8b))
- feat: improve Chrome and Firefox builds ([11abc21](https://github.com/nicopasla/better-intra/commit/11abc21))

### Bug fixes 🐛

- fix: change config to use boolean instead of true ([ac68878](https://github.com/nicopasla/better-intra/commit/ac68878))
- fix: rename js imports to ts imports ([c0d77f3](https://github.com/nicopasla/better-intra/commit/c0d77f3))
- fix: remove duplicate config call ([f46c8a4](https://github.com/nicopasla/better-intra/commit/f46c8a4))
- fix: remove text-shadow from elements with inline styles ([4dcbd33](https://github.com/nicopasla/better-intra/commit/4dcbd33))
- 
### Maintenance 🧹

- chore: remove alternative layout ([2fc4db9](https://github.com/nicopasla/better-intra/commit/2fc4db9))
- chore: Bump concurrently from ^9.2.1 to ^10.0.0 ([23b5fb7](https://github.com/nicopasla/better-intra/commit/23b5fb7))

## [1.0.8] - 2026-05-29

### Bug fixes 🐛

- fix(theme-manager): clean up code formatting and remove unnecessary whitespace ([a487b5a](https://github.com/nicopasla/better-intra/commit/a487b5a))
- fix(theme-v2): fix cluster layout and remove unused CSS rules ([bce5abb](https://github.com/nicopasla/better-intra/commit/bce5abb))
- fix(theme-manager): correct variable casing for theme imports ([f9fdcc8](https://github.com/nicopasla/better-intra/commit/f9fdcc8))

### Maintenance 🧹

- chore(docs): update README ([e80493b](https://github.com/nicopasla/better-intra/commit/e80493b))

### Other Changes 🔄

- docs: add Intra v2 dark mode feature reference to README ([b9f6b7f](https://github.com/nicopasla/better-intra/commit/b9f6b7f))

## [1.0.7] - 2026-05-27

### Features 🎉

- feat: implement dark mode ([3fa719a](https://github.com/nicopasla/better-intra/commit/3fa719a))

### Bug fixes 🐛

- fix(profile-card): update progress bar styling to hide wave when progress is 0 ([ac01671](https://github.com/nicopasla/better-intra/commit/ac01671))

## [1.0.6] - 2026-05-27

### Features 🎉

- feat(profile): add option to use custom color on profile card ([0aa21c5](https://github.com/nicopasla/better-intra/commit/0aa21c5))
- feat(profile-card): add custom styling and theme application for profile card ([a05cfbb](https://github.com/nicopasla/better-intra/commit/a05cfbb))
- feat(logtime): add new fetched visuals for other profiles ([b255237](https://github.com/nicopasla/better-intra/commit/b255237))
- feat(render): implement capping logic ([b02c43e](https://github.com/nicopasla/better-intra/commit/b02c43e))
- feat(milestones): enhance milestone styles with improved gradients and shadows ([1780b41](https://github.com/nicopasla/better-intra/commit/1780b41))
- feat(hubSettings): implement cloud sync functionality and update save button states ([f8ae016](https://github.com/nicopasla/better-intra/commit/f8ae016))
- feat(account): add sync toggle and update button states in account tab ([2f356ad](https://github.com/nicopasla/better-intra/commit/2f356ad))
- feat(account): add optional success callback to loginWith42 function ([3aac664](https://github.com/nicopasla/better-intra/commit/3aac664))

### Bug fixes 🐛

- fix(logtime-settings): change orders of two options ([42aad6c](https://github.com/nicopasla/better-intra/commit/42aad6c))
- fix(hub-settings): update input field styling and placeholder, adjust maxlength to improve user experience ([7b98dc5](https://github.com/nicopasla/better-intra/commit/7b98dc5))

### Maintenance 🧹

- chore(account): enhance account tab layout and styling with improved card designs and action buttons ([c1dbd1b](https://github.com/nicopasla/better-intra/commit/c1dbd1b))
- chore(about-panel): enhance layout and styling of the about panel with new action links and improved tech stack presentation ([89c3eaa](https://github.com/nicopasla/better-intra/commit/89c3eaa))
- chore(clusters): update overrides for row positions in Belgium clusters ([8934e99](https://github.com/nicopasla/better-intra/commit/8934e99))
- chore: update subproject commit reference in better-intra-worker ([5738919](https://github.com/nicopasla/better-intra/commit/5738919))
- chore(about): add web-ext version to about panel and update vite config ([4357cc1](https://github.com/nicopasla/better-intra/commit/4357cc1))
- chore: update subproject commit reference in better-intra-worker ([6e48db0](https://github.com/nicopasla/better-intra/commit/6e48db0))
- chore: update dependencies in package.json and package-lock.json ([78b74c1](https://github.com/nicopasla/better-intra/commit/78b74c1))

### Other Changes 🔄

- refactor(highlight): enhance structure and readability of highlight logic and style injection ([ad53b78](https://github.com/nicopasla/better-intra/commit/ad53b78))
- refactor(account): simplify account tab rendering and enhance UI layout ([0d59447](https://github.com/nicopasla/better-intra/commit/0d59447))
- refactor(main): streamline feature initialization by using a mapping approach ([3f35e37](https://github.com/nicopasla/better-intra/commit/3f35e37))
- refactor(clusters): modularize cluster handling by separating DOM and UI logic ([28ed341](https://github.com/nicopasla/better-intra/commit/28ed341))
- refactor(account): refactor account management with improved state handling and modular handlers ([c75af7a](https://github.com/nicopasla/better-intra/commit/c75af7a))
- refactor(config): restructure configuration management and enhance type safety ([4a2e052](https://github.com/nicopasla/better-intra/commit/4a2e052))
- refactor(logtime): Split logtime feature into separate modules ([effa28c](https://github.com/nicopasla/better-intra/commit/effa28c))

## [1.0.5] - 2026-05-21

### Features 🎉

- feat(shortcuts): add separator styling to shortcuts display for improved layout ([4463049](https://github.com/nicopasla/better-intra/commit/4463049))
- feat(shortcuts): add emoji support to shortcut links and enhance rendering ([2a1f6c7](https://github.com/nicopasla/better-intra/commit/2a1f6c7))
- feat(milestones): add milestone animations and styles to enhance profile visuals ([256e507](https://github.com/nicopasla/better-intra/commit/256e507))

### Bug fixes 🐛

- fix(profile): update placeholder text and translate alignment labels in modal ([dc1b2d8](https://github.com/nicopasla/better-intra/commit/dc1b2d8))
- fix(milestones): remove not used CSS ([d14a719](https://github.com/nicopasla/better-intra/commit/d14a719))
- fix(milestones): refactor animation function and improve milestone enhancement logic ([a898912](https://github.com/nicopasla/better-intra/commit/a898912))
- fix(logtime): improve log slider behavior and enhance scroll functionality ([66bf033](https://github.com/nicopasla/better-intra/commit/66bf033))
- fix(visuals): enhance text styles for better readability in profile section ([401dbdf](https://github.com/nicopasla/better-intra/commit/401dbdf))
- fix(manifest): ensure incognito mode is set to not allowed ([df97180](https://github.com/nicopasla/better-intra/commit/df97180))
- fix(publish): move Chrome artifact to the root directory ([b9f7291](https://github.com/nicopasla/better-intra/commit/b9f7291))

### Maintenance 🧹

- chore(hubSettings): update description for logtime average display setting ([da0960c](https://github.com/nicopasla/better-intra/commit/da0960c))

## [1.0.4] - 2026-05-20

### Bug fixes 🐛

- fix(hubSettings): prevent event propagation on setting control interactions ([4a00930](https://github.com/nicopasla/better-intra/commit/4a00930))
- fix(logtime): implement fetch hook in separate hook.js file ([7109a19](https://github.com/nicopasla/better-intra/commit/7109a19))

### Maintenance 🧹

- chore: update daisyui version to 5.5.20 ([460c9ae](https://github.com/nicopasla/better-intra/commit/460c9ae))

### Other Changes 🔄

- refactor(publish.yaml): separate web-ext build steps for Firefox and Chrome ([a260a2b](https://github.com/nicopasla/better-intra/commit/a260a2b))
- refactor(package.json): add Brave browser support for development scripts ([6a9b67b](https://github.com/nicopasla/better-intra/commit/6a9b67b))
- refactor(events): integrate Belgium event data and optimize filter logic ([4e1afb2](https://github.com/nicopasla/better-intra/commit/4e1afb2))
- refactor(clusters): integrate Belgium cluster definitions and refactor screen building logic ([6258906](https://github.com/nicopasla/better-intra/commit/6258906))
- refactor(hubSettings): update cluster setting to use select input with options ([c0a202d](https://github.com/nicopasla/better-intra/commit/c0a202d))
- refactor(hubSettings): enhance number input handling with euro suffix and improve select option comparison ([c71e216](https://github.com/nicopasla/better-intra/commit/c71e216))
- refactor(logtime): improve scroll handling and CSS properties for better performance ([6680392](https://github.com/nicopasla/better-intra/commit/6680392))
- refactor: migrate storage API from Firefox to Chrome ([4f58f66](https://github.com/nicopasla/better-intra/commit/4f58f66))
- refactor(games): remove Flagle game integration code ([5ce51de](https://github.com/nicopasla/better-intra/commit/5ce51de))
- refactor(scripts): separate web-ext commands for Firefox and Chrome ([2fa7641](https://github.com/nicopasla/better-intra/commit/2fa7641))
- refactor: migrate storage API from Firefox to Chrome ([c86b983](https://github.com/nicopasla/better-intra/commit/c86b983))


## [1.0.3] - 2026-05-19

### Features 🎉

- feat(profile): add drag-and-drop card ordering UI and layout configuration ([bf8ad75](https://github.com/nicopasla/better-intra/commit/bf8ad75))

### Bug fixes 🐛

- fix(hub): update modal dimensions to be responsive and full-width ([788d794](https://github.com/nicopasla/better-intra/commit/788d794))
- fix(shortcuts): add fallback icon for shortcut links on image load error ([39da338](https://github.com/nicopasla/better-intra/commit/39da338))

### Other Changes 🔄

- refactor(profile): remove 'Hide achievements' setting and update layout configuration ([892e10d](https://github.com/nicopasla/better-intra/commit/892e10d))

## [1.0.2] - 2026-05-18

### Features 🎉

- feat(profile): add alternative layout and hide achievements options ([3cef0e9](https://github.com/nicopasla/better-intra/commit/3cef0e9))
- feat(profile): add banner and background mode options ([2a80d24](https://github.com/nicopasla/better-intra/commit/2a80d24))

### Bug fixes 🐛

- fix(logtime): refine CSS selectors for logtime components ([91670b0](https://github.com/nicopasla/better-intra/commit/91670b0))
- fix(docs): update clone command in README and remove zipping instruction ([1bd69db](https://github.com/nicopasla/better-intra/commit/1bd69db))
- fix(publish): update artifact handling in GitHub Actions workflow ([8c54cf7](https://github.com/nicopasla/better-intra/commit/8c54cf7))

### Maintenance 🧹

- chore(shortcuts): update display styles for shortcut links and improve layout ([8d4daa9](https://github.com/nicopasla/better-intra/commit/8d4daa9))

## [1.0.1] - 2026-05-17

### Features 🎉

- feat(publish): add GitHub Actions workflow for building and publishing releases ([10f11cd](https://github.com/nicopasla/better-intra/commit/10f11cd))
- feat(account): implement login hashing for enhanced security ([d98553f](https://github.com/nicopasla/better-intra/commit/d98553f))

### Bug fixes 🐛

- fix(highlight): update style import and formatting for consistency ([c7a9850](https://github.com/nicopasla/better-intra/commit/c7a9850))
- fix(account): update API endpoints for cloud settings and visuals ([0afa0b3](https://github.com/nicopasla/better-intra/commit/0afa0b3))
- fix(package): update version to 1.0.1 ([b01eafd](https://github.com/nicopasla/better-intra/commit/b01eafd))

## [1.0.0] - 2026-05-17

### Features 🎉

- feat(about): add About panel with technical stack information and SVG icons ([665aa9c](https://github.com/nicopasla/better-intra/commit/665aa9c))
- feat(account): integrate 42 logo SVG and update button styles ([19a5259](https://github.com/nicopasla/better-intra/commit/19a5259))
- feat(hub): add GitHub SVG icon to hub settings modal ([2ca6bac](https://github.com/nicopasla/better-intra/commit/2ca6bac))
- feat(account): enhance button states for push, pull, and test connection actions ([3024960](https://github.com/nicopasla/better-intra/commit/3024960))
- feat(profile): add arrow share icon and migrate to lit ([4fadc7c](https://github.com/nicopasla/better-intra/commit/4fadc7c))
- feat(profile): implement seat highlighting ([6c0be0a](https://github.com/nicopasla/better-intra/commit/6c0be0a))
- feat(clusters): enhance cluster picker with tooltip and improve rendering logic ([471501e](https://github.com/nicopasla/better-intra/commit/471501e))
- feat(events): enhance event filter UI with improved styling and functionality ([5fd1bb4](https://github.com/nicopasla/better-intra/commit/5fd1bb4))
- feat(account): refactor login handling to use cloud login and enhance connection checks ([76ab606](https://github.com/nicopasla/better-intra/commit/76ab606))
- feat(account): enhance cloud synchronization with token management using oAuth from 42 ([d3b6e1c](https://github.com/nicopasla/better-intra/commit/d3b6e1c))
- feat(logtime): refactor fetch hook to use event listener for stats extraction ([9a5ab24](https://github.com/nicopasla/better-intra/commit/9a5ab24))

### Bug fixes 🐛

- fix(manifest): update strict minimum version for Gecko settings to 140.0 ([949ef80](https://github.com/nicopasla/better-intra/commit/949ef80))
- fix(shortcuts): update shortcuts display integration and styling ([de3cdb2](https://github.com/nicopasla/better-intra/commit/de3cdb2))
- fix(manifest): remove redundant match pattern for content scripts ([3bfb6e1](https://github.com/nicopasla/better-intra/commit/3bfb6e1))
- fix(clusters): add type annotations for cluster dimensions ([c9bbe72](https://github.com/nicopasla/better-intra/commit/c9bbe72))
- fix(account): improve 42 authentication handling with message listener and remove polling ([04bcfe5](https://github.com/nicopasla/better-intra/commit/04bcfe5))
- fix(profile): correct avatar opacity handling in updateVisuals function ([d7e2ead](https://github.com/nicopasla/better-intra/commit/d7e2ead))

### Maintenance 🧹

- chore(manifest): update extension ID and add update URL; add updates.json for version management ([b497345](https://github.com/nicopasla/better-intra/commit/b497345))
- chore(docs): add new account connection image and update existing account image ([d4b73e7](https://github.com/nicopasla/better-intra/commit/d4b73e7))
- chore(svg): update settings gear icon ([1f82973](https://github.com/nicopasla/better-intra/commit/1f82973))
- chore: remove GitHub Actions build workflow ([a6ad81b](https://github.com/nicopasla/better-intra/commit/a6ad81b))
- chore(profile): refactor event handling and remove unused profile styles ([accbc08](https://github.com/nicopasla/better-intra/commit/accbc08))
- chore: update dependencies to latest versions ([99b21b8](https://github.com/nicopasla/better-intra/commit/99b21b8))

### Other Changes 🔄

- refactor: migrate entire project from Userscript to standalone Firefox Extension ([5119ec6](https://github.com/nicopasla/better-intra/commit/5119ec6))


## [0.1.0] - 2026-05-13

### Features 🎉

- feat(logtime): add emoji customization and related settings for logtime feature ([829f9f1](https://github.com/nicopasla/better-intra/commit/829f9f1))
- feat(shortcuts): add favicon retrieval and enhance shortcut row UI ([56347ca](https://github.com/nicopasla/better-intra/commit/56347ca))
- feat(shortcuts): add shortcuts feature with UI for managing links ([73492e4](https://github.com/nicopasla/better-intra/commit/73492e4))

### Bug fixes 🐛

- fix(visuals): refine avatar selector to include specific dimensions ([3207100](https://github.com/nicopasla/better-intra/commit/3207100))

### Maintenance 🧹

- chore: Bump version to 0.1.0 and update changelog ([d233063](https://github.com/nicopasla/better-intra/commit/d233063))
- chore(refactor): Migrate from innerHTML to lit-html templates ([e05b07d](https://github.com/nicopasla/better-intra/commit/e05b07d))

### Other Changes 🔄

- refactor(hub): enhance styling and button sizes in hub modal ([61e9112](https://github.com/nicopasla/better-intra/commit/61e9112))
- refactor(clusters): consolidate configuration management and remove utility functions ([3d7d18d](https://github.com/nicopasla/better-intra/commit/3d7d18d))

## [0.0.4] - 2026-05-11

### Bug fixes 🐛

- fix(hub): improve modal header styling and version display ([cbb7171](https://github.com/nicopasla/better-intra/commit/cbb7171))
- fix(logtime): enhance liquid-fill styles and manage past state animations ([63e1878](https://github.com/nicopasla/better-intra/commit/63e1878))

## [0.0.3] - 2026-05-11

### Bug fixes 🐛

- fix(logtime): update fetch hook to support unsafeWindow and ensure proper initialization ([8e54b88](https://github.com/nicopasla/better-intra/commit/8e54b88))

## [0.0.2] - 2026-05-11

### Features 🎉

- feat(hub): update icons and add theme toggle functionality ([cd7f7ca](https://github.com/nicopasla/better-intra/commit/cd7f7ca))
- feat(profile): Rename background variable for consistency and clarity ([d792b01](https://github.com/nicopasla/better-intra/commit/d792b01))
- feat(profile): Make the username font size bigger ([fa119c2](https://github.com/nicopasla/better-intra/commit/fa119c2))
- feat: Add userscript description ([60ece35](https://github.com/nicopasla/better-intra/commit/60ece35))

### Bug fixes 🐛

- fix(logtime): Prevent multiple initializations and optimize resource fetching ([1447068](https://github.com/nicopasla/better-intra/commit/1447068))
- fix(profile): Add findSlotsButton function to manage slots redirection ([80e1694](https://github.com/nicopasla/better-intra/commit/80e1694))
- fix(profile): Adjust font size and improve code readability ([8c54397](https://github.com/nicopasla/better-intra/commit/8c54397))

### Maintenance 🧹

- chore: Add paths to build triggers for push and pull_request ([a324ac0](https://github.com/nicopasla/better-intra/commit/a324ac0))
- chore: Add GitHub Actions workflow for release drafting ([0797d22](https://github.com/nicopasla/better-intra/commit/0797d22))
- chore(profile): Refactor profile visuals ([8aa3ff8](https://github.com/nicopasla/better-intra/commit/8aa3ff8))
- chore: Update README ([773a0f2](https://github.com/nicopasla/better-intra/commit/773a0f2))

[unreleased]: https://github.com/nicopasla/better-intra/compare/v1.13.0...HEAD
[1.13.0]: https://github.com/nicopasla/better-intra/compare/v1.12.1...v1.13.0
[1.12.1]: https://github.com/nicopasla/better-intra/compare/v1.12.0...v1.12.1
[1.12.0]: https://github.com/nicopasla/better-intra/compare/v1.11.15...v1.12.0
[1.11.15]: https://github.com/nicopasla/better-intra/compare/v1.11.14...v1.11.15
[1.11.14]: https://github.com/nicopasla/better-intra/compare/v1.11.13...v1.11.14
[1.11.13]: https://github.com/nicopasla/better-intra/compare/v1.11.12...v1.11.13
[1.11.12]: https://github.com/nicopasla/better-intra/compare/v1.11.11...v1.11.12
[1.11.11]: https://github.com/nicopasla/better-intra/compare/v1.11.10...v1.11.11
[1.11.10]: https://github.com/nicopasla/better-intra/compare/v1.11.9...v1.11.10
[1.11.9]: https://github.com/nicopasla/better-intra/compare/v1.11.8...v1.11.9
[1.11.8]: https://github.com/nicopasla/better-intra/compare/v1.11.7...v1.11.8
[1.11.7]: https://github.com/nicopasla/better-intra/compare/v1.11.6...v1.11.7
[1.11.6]: https://github.com/nicopasla/better-intra/compare/v1.11.5...v1.11.6
[1.11.5]: https://github.com/nicopasla/better-intra/compare/v1.11.4...v1.11.5
[1.11.4]: https://github.com/nicopasla/better-intra/compare/v1.11.3...v1.11.4
[1.11.3]: https://github.com/nicopasla/better-intra/compare/v1.11.2...v1.11.3
[1.11.2]: https://github.com/nicopasla/better-intra/compare/v1.11.1...v1.11.2
[1.11.1]: https://github.com/nicopasla/better-intra/compare/v1.11.0...v1.11.1
[1.11.0]: https://github.com/nicopasla/better-intra/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/nicopasla/better-intra/compare/v1.9.1...v1.10.0
[1.9.1]: https://github.com/nicopasla/better-intra/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/nicopasla/better-intra/compare/v1.8.6...v1.9.0
[1.8.6]: https://github.com/nicopasla/better-intra/compare/v1.8.5...v1.8.6
[1.8.5]: https://github.com/nicopasla/better-intra/compare/v1.8.4...v1.8.5
[1.8.4]: https://github.com/nicopasla/better-intra/compare/v1.8.3...v1.8.4
[1.8.3]: https://github.com/nicopasla/better-intra/compare/v1.8.2...v1.8.3
[1.8.2]: https://github.com/nicopasla/better-intra/compare/v1.8.1...v1.8.2
[1.8.1]: https://github.com/nicopasla/better-intra/compare/v1.8.0...v1.8.1
[1.8.0]: https://github.com/nicopasla/better-intra/compare/v1.7.2...v1.8.0
[1.7.2]: https://github.com/nicopasla/better-intra/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/nicopasla/better-intra/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/nicopasla/better-intra/compare/v1.6.3...v1.7.0
[1.6.3]: https://github.com/nicopasla/better-intra/compare/v1.6.2...v1.6.3
[1.6.2]: https://github.com/nicopasla/better-intra/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/nicopasla/better-intra/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/nicopasla/better-intra/compare/v1.5.4...v1.6.0
[1.5.4]: https://github.com/nicopasla/better-intra/compare/v1.5.3...v1.5.4
[1.5.3]: https://github.com/nicopasla/better-intra/compare/v1.5.2...v1.5.3
[1.5.2]: https://github.com/nicopasla/better-intra/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/nicopasla/better-intra/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/nicopasla/better-intra/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/nicopasla/better-intra/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/nicopasla/better-intra/compare/v1.3.2...v1.4.0
[1.3.2]: https://github.com/nicopasla/better-intra/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/nicopasla/better-intra/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/nicopasla/better-intra/compare/v1.2.5...v1.3.0
[1.2.5]: https://github.com/nicopasla/better-intra/compare/v1.2.4...v1.2.5
[1.2.4]: https://github.com/nicopasla/better-intra/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/nicopasla/better-intra/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/nicopasla/better-intra/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/nicopasla/better-intra/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/nicopasla/better-intra/compare/v1.1.5...v1.2.0
[1.1.5]: https://github.com/nicopasla/better-intra/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/nicopasla/better-intra/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/nicopasla/better-intra/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/nicopasla/better-intra/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/nicopasla/better-intra/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/nicopasla/better-intra/compare/v1.0.9...v1.1.0
[1.0.9]: https://github.com/nicopasla/better-intra/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/nicopasla/better-intra/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/nicopasla/better-intra/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/nicopasla/better-intra/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/nicopasla/better-intra/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/nicopasla/better-intra/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/nicopasla/better-intra/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/nicopasla/better-intra/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/nicopasla/better-intra/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/nicopasla/better-intra/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/nicopasla/better-intra/compare/v0.0.4...v0.1.0
[0.0.4]: https://github.com/nicopasla/better-intra/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/nicopasla/better-intra/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/nicopasla/better-intra/compare/v0.0.1...v0.0.2


**Full Changelog:** https://github.com/nicopasla/better-intra/compare/v0.0.1...HEAD
