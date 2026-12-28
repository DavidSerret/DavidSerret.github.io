// Projects shown on the page, in this order.
// To add one, copy a block and change it. `featured: true` puts it at the top, already open.
// `image` is optional: save the file in screenshots/ and write its path.
const PROJECTS = [
  {
    name: 'Hazier',
    featured: true,
    stack: 'Python · TypeScript · MapLibre · deck.gl · GitHub Actions',
    links: { Live: 'https://davidserret.github.io/Hazier/', Repo: 'https://github.com/DavidSerret/Hazier' },
    image: 'screenshots/hazier.jpg',
    description: 'Forecasts when smoke from fires in Sumatra and Borneo will reach eight areas of Malaysia and Singapore, and which provinces it comes from.',
    features: [
      'Combines NASA FIRMS fire detections, ECMWF winds and Copernicus (CAMS) air quality data',
      'Particle trajectory model written from scratch, looking 72 hours ahead',
      'Runs and publishes itself several times a day with GitHub Actions',
    ],
  },
  {
    name: 'RAG Engine',
    featured: true,
    stack: 'Next.js · TypeScript · Supabase/pgvector · Cohere',
    links: { Live: 'https://rag-engine-gamma.vercel.app', Repo: 'https://github.com/DavidSerret/rag-engine' },
    image: 'screenshots/rag-engine.png',
    description: 'Ask questions about your own documents and get answers that cite the passage they come from.',
    features: [
      'Two-step retrieval: vector search first, then reranking of the best matches',
      'Reads PDF, Word, Markdown and plain text',
      'Chunking, retrieval and prompting built without a RAG framework',
    ],
  },
  {
    name: 'SiniMaps',
    featured: true,
    stack: 'React · TypeScript · Google Maps · Supabase · PWA',
    links: { Live: 'https://davidserret.github.io/sinimaps/', Repo: 'https://github.com/DavidSerret/sinimaps' },
    image: 'screenshots/sinimaps.jpg',
    description: 'A personal travel map: save places, organise them and find them again, even without a connection.',
    features: [
      'Installable, and the saved list works offline',
      'Optional sign-in that syncs places between devices',
      'Imports saved lists from Google Takeout',
      'More than 400 automated tests, run before every deployment',
    ],
  },
  {
    name: 'DialysisX',
    stack: 'React Native · React · ASP.NET Core · SignalR · PostgreSQL',
    links: { Repo: 'https://github.com/HS-Carlos/DialysisX' },
    image: 'screenshots/dialysisx.jpg',
    description: 'SDU project by a team of six: a prototype of shared virtual bike rides for patients during dialysis.',
    features: [
      'Patients join a shared video route from a phone app, with live updates over SignalR',
      'Phone app, web app and backend services running together with Docker',
    ],
  },
  {
    name: 'DeskUp',
    stack: 'Laravel · Python · Tailwind · Docker · Raspberry Pi Pico W',
    links: { Repo: 'https://github.com/DavidSerret/DeskUp' },
    description: 'Team project at SDU: a smart office platform for height-adjustable desks, with web, embedded and AI parts.',
    features: [
      'Real-time desk height control and user session tracking',
      'AI posture analyzer via Python + MediaPipe',
      'Raspberry Pi Pico W embedded controller with OLED display',
      'Automated cleaning schedules and 3D office layout (Three.js)',
    ],
  },
  {
    name: 'Routr',
    stack: 'Next.js · TypeScript · Duffel API · Upstash Redis · Vercel',
    links: { Live: 'https://routr-rosy.vercel.app', Repo: 'https://github.com/DavidSerret/routr' },
    image: 'screenshots/routr-landing.png',
    description: 'Flight search built on live data from the Duffel API.',
    features: [
      'Multi-airport search across origins and destinations simultaneously',
      'Price calendar to shift dates and find cheaper fares',
      'Advanced filters: stops, layover duration, cabin class, airlines',
      'Redis caching to reduce latency and API cost',
    ],
  },
];
