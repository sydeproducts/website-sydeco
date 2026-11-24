## What

<!-- one or two sentences: what a visitor or caller can now do that they could not before -->

## Why

<!-- the problem, the report, or the decision behind it. link the issue if there is one -->

## Proof

<!-- paste the output of `bash .claude/skills/verify-sydeco/verify.sh`, or the specific
     evidence that this works. "the page loads" is not proof for a client-rendered section. -->

```
$ bash .claude/skills/verify-sydeco/verify.sh
...
```

## Risk and rollback

<!-- what could break, and how to undo it. routing → deploy is the only rollback path today. -->

## Checklist

- [ ] `verify-sydeco` passes locally
- [ ] checked in all three locales (`en`, `fr`, `id`) when copy or layout changed
- [ ] no `.env*`, credentials, or `.verify/` artifacts in the diff
- [ ] screenshots attached when the change is visual
