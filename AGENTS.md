# Life Balance — agent notes

## UI and motion

Follow the LifeSmart design and motion standard. The canonical guide is:

https://github.com/lifesmart-financial-literacy/lifesmart-platform/blob/main/docs/design/README.md

This repo also has `.cursor/rules/lifesmart-ui.mdc` (always applied). Use the
component library for this app's framework (shadcn/ui or the existing kit;
shadcn-vue + Inspira UI + motion-v in Vue; CSS motion utilities for the
accounts HTML app). Use LifeSmart tokens. Respect `prefers-reduced-motion`,
animate only `transform` and `opacity`, prefer skeletons to spinners, and
add page transitions and button/card micro-interactions.
