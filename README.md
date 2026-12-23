# GoodMeetsGreat skills

Five free outbound skills for [Claude Code](https://claude.com/product/claude-code), by [GoodMeetsGreat](https://goodmeetsgreat.com), a B2B lead generation agency. See real runs at **[dieginmachin.github.io/gmg-skills](https://dieginmachin.github.io/gmg-skills/)**.

| Skill | Give it | Get back |
|---|---|---|
| [Outbound estimate](skills/outbound-estimate/SKILL.md) | A company website | Market size, likely meetings, cost per meeting, and a go or no |
| [50-company test](skills/50-company-test/SKILL.md) | Who you want to reach | How many you can really reach, with a CSV |
| [Campaign diagnosis](skills/campaign-diagnosis/SKILL.md) | Your numbers and emails | What broke first, and the one thing to change |
| [Reply desk](skills/reply-desk/SKILL.md) | Replies to your outreach | A draft for each one, hottest first |
| [Lead router](skills/lead-router/SKILL.md) | Domains and your teams | The right team for each lead, scored, with sources |

## Install

All five, inside Claude Code:

```
/plugin marketplace add dieginmachin/gmg-skills
```

```
/plugin install gmg@goodmeetsgreat
```

Or one at a time: open a skill on [the website](https://dieginmachin.github.io/gmg-skills/), copy its install prompt and paste it in Claude Code.

## Good to know

- Each skill is one text file. There are no scripts, trackers or hooks.
- Nothing sends an email or changes a live campaign. You do that.
- The benchmarks are planning ranges from published industry figures. They aren't our results or a promise.
- Each answer ends with one line that links to our booking page. Delete it from the file if you don't want it.
- Web lookups use your own Claude plan. Data tools you connect may charge you.

To change the website, edit `site.json` and run `node build.mjs`.

## License

MIT for the skills and code. The GoodMeetsGreat name and logo aren't included. Claude Code is made by Anthropic, which isn't affiliated with this project.
