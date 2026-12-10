# Protocol Explorer → CPaaS

Source `/` → CPaaS `/`: adapt topology artwork/motion to the existing Chinese SMPP
course. Keep its course, packet records, search, inspection and shared timeline.

Ownership: public/devices holds extracted SVG artwork; src/Topology.tsx renders it;
src/animation.ts defines pure clock-driven easing and phases. No source deployment
bundle, iframe or screenshot is used as the implementation.

Transferred: laptop, server, network and database artwork; straight topology lanes;
progressive link drawing; cubic-bezier(0.16,1,0.3,1) camera/reveal easing; linear
packet flight. Shared normalized progress keeps pause, reverse seek and speed
changes synchronized. Unused cloud/switch/camera/tv artwork is available for courses.

Adaptations/gaps: SMPP node positions, duration and course-specific layout remain;
phone is custom; dark palette uses a filter.
This is not a complete clone of every reference course or every application feature.
Browser comparison and behavioral checks must be reported separately from builds.

## Validation

Node 24: npm ci, npm run typecheck and npm run build passed.
Headless Chromium checked pause freezing, forward/back steps, topology/sequence
switching, packet dialog, full 4x playback, reset, mobile overflow and SVG loading.
Desktop (1440x1000) and mobile (390x844) screenshots were inspected. The downloaded
reference HTML/CSS/JS was rendered in an isolated local research server to compare
its artwork and panel appearance; that research server is not part of the app.
Direct remote browser comparison failed TLS trust; verification was not disabled.
No frame-by-frame equivalence claim is made. Netlify was not deployed in this task.
