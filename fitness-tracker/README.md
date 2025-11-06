## Daily Flow Fitness Tracker

Daily Flow Fitness is a five-page fitness workspace that helps you coordinate workouts, nutrition, progress reviews, and weekly planning. The experience is optimized for deployment on Vercel and ships with an editable Word document that mirrors the app structure for offline planning.

### Pages
- **Dashboard**: Training, recovery, and habit snapshot with a direct download link to the Word template.
- **Workouts**: Log sessions with intensity, duration, and notes.
- **Nutrition**: Track meals, macro totals, and hydration by day.
- **Progress**: Review two-week trends across training load, nutrition, and recovery.
- **Planner**: Manage habits, focus goals, and daily recovery check-ins.

### Commands

```bash
# install dependencies
npm install

# start local dev server
npm run dev

# run lint checks
npm run lint

# build for production
npm run build

# regenerate the Word template in /public
npm run generate:doc
```

> The Word document is produced at `public/daily-flow-fitness-tracker.docx` and is automatically linked from the dashboard.

### Environment
- Next.js App Router with Tailwind CSS.
- Local state persisted with `localStorage` for workouts, meals, wellness check-ins, habits, and goals.
- Docx generation powered by the [`docx`](https://www.npmjs.com/package/docx) package.
