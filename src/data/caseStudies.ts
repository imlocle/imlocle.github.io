export type StoryIllustration =
  | "hardware"
  | "server-workflows"
  | "workload-queue"
  | "ai-comparison"
  | "alfred-flow"
  | "request-accounting"
  | "mac-preview"
  | "cleanup-flow"
  | "mac-build";

export interface StoryContent {
  title: string;
  intro: string;
  description?: string;
  social?: { image: string; alt: string };
  sections: { title: string; text: string; illustration?: StoryIllustration }[];
}

export const caseStudies = {
  "ai-server": {
    title: "How much AI can you run on a 2013 MacBook Pro?",
    intro:
      "I installed Ubuntu Server on a spare MacBook Pro and gave it four jobs: run language models, generate embeddings, transcribe audio, and extract text from webpages. The hardware limitations ended up being the most interesting part.",
    description:
      "How I repurposed a 2013 MacBook Pro for CPU-based inference, embeddings, transcription, and web extraction, and what I learned about running those workloads on one machine.",
    social: {
      image: "/projects/ai-server/social-preview.png",
      alt: "AI Server case study with an illustrated laptop and CPU block",
    },
    sections: [
      {
        title: "Why I reused the laptop",
        text: "I wanted to learn what it takes to operate AI services myself before buying hardware or relying on a hosted API for every job. I had specific things to try: turn recordings into searchable text, process documents, and retrieve passages by meaning. The spare machine let me find out which parts of those workflows were practical on a CPU and which needed tighter limits.",
      },
      {
        title: "The hardware",
        text: "The machine is a late-2013 15-inch Retina MacBook Pro. I ran Ubuntu Server headless and administered it from a separate Mac. I tried to get the discrete GeForce GT 750M working for inference. GPU initialization failed, and a separate NVIDIA driver build failure later blocked a kernel update. Removing the unused driver stack let package configuration finish. Ollama showed CPU processing, which is the setup I kept.",
        illustration: "hardware",
      },
      {
        title: "Where the work happens",
        text: "The Ubuntu host serves independent HTTP APIs. A CLI can call each one directly. In a document workflow, the separate client owns application logic, document processing, the heavy-job queue, and decisions about persistence and retention. PostgreSQL and pgvector live on the client side where that retrieval setup is used. Early tests used private HTTP access. The reference setup binds services to loopback and reaches them through OpenSSH forwarding.",
        illustration: "server-workflows",
      },
      {
        title: "What fits on the CPU",
        text: "I used a quantized Qwen3 4B Instruct model in Ollama for routine work and tried Qwen3 8B for more demanding synthesis. Larger weights compete for the same RAM as the prompt context and the rest of the system. One 8B failure led to a 4B retry, and that retry could also fail. After hitting context and turnaround limits, I shortened prompts, chunked long documents, capped output, and separated connection, stream-idle, and overall deadlines. I would need paired tests to say when the 8B model earns the extra resources.",
      },
      {
        title: "Embeddings make passages searchable",
        text: "Ollama runs Nomic Embed Text and returns a 768-dimensional vector under the client contract. The client chunks documents, stores passage vectors, embeds the query, and looks up nearby vectors in PostgreSQL with pgvector. In a fictional workshop notebook, a search for “how do I check for leaks?” might surface a passage called “Pressure test procedure.” Ingestion and queries need the same model and preprocessing. Two models can return the same number of coordinates while placing passages in incompatible spaces.",
      },
      {
        title: "Transcribing audio from another machine",
        text: "I wanted personal recordings in a form I could search and summarize. I ran whisper.cpp under systemd and sent audio to it over HTTP from another machine. The client could retain segment timestamps so I could find the original audio again. I separately tried WhisperX for alignment and speaker diarization. The CPU job was still running when I checked after 40 minutes, and I never confirmed a complete speaker-labeled result. I disabled that experiment and kept whisper.cpp.",
      },
      {
        title: "Extracting selected webpages",
        text: "I ran Firecrawl Local as an optional loopback service and reached it through an SSH forward maintained by autossh and macOS launchd. I verified known-URL scrapes returning Markdown and a site map returning candidate links. A broad crawl missed a requested page, and a later selection wasted slots on images. I moved toward filtering links before scraping chosen pages individually. Public website extraction still needs external network access, and pages that require browser rendering can fail in this setup.",
      },
      {
        title: "The queue is part of the design",
        text: "A long transcription, an embedding batch, and a generation request share cores, memory bandwidth, and RAM. I gave the client one active slot for heavy jobs so it could show which job was running and which were waiting. Direct service calls can still compete with scheduled work. Long model requests sometimes reached their deadline. I kept smaller models for routine jobs and checked service status and functional requests separately, since a service can restart successfully while a workload still fails.",
        illustration: "workload-queue",
      },
      {
        title: "Making the setup reproducible",
        text: "The public repository records the historical installation and includes newer systemd, SSH, and launchd configuration templates, Python reference clients, shell health checks, offline tests, and troubleshooting notes. Historical runs establish that individual services worked, including transcription from a separate machine. The published templates are a reference configuration. Their exact end-to-end deployment and current host behavior remain unverified.",
      },
      {
        title: "What I would measure next",
        text: "One historical Ollama snapshot showed a 4,096-token context. Several application requests hit a 1,000-second deadline, which tells me where the client stopped waiting. A longer transcription returned segments, but the records lack its wall time. I would compare cold and warm runs on the same synthetic inputs, record quality alongside latency, and measure memory pressure and queue wait before choosing new hardware.",
      },
      {
        title: "Running AI locally and in the cloud",
        text: "I used two approaches for different workloads. AI Server gave me control over how I ran local jobs. Alfred needed a public endpoint and a way to govern shared usage of a managed model. They are independent projects.",
        illustration: "ai-comparison",
      },
    ],
  },
  alfred: {
    title:
      "How do you put an AI assistant on a public website without giving it an unlimited budget?",
    intro:
      "I wanted visitors to be able to ask about my work without reading every project page. Once I had a chatbot, I had to decide what it could read, how often it could run, and how the site should behave when it was unavailable.",
    description:
      "How I designed a portfolio assistant with Amazon Bedrock, curated public knowledge, transactional inference allowances, and a fallback when the demo is unavailable.",
    social: {
      image: "/projects/alfred/social-preview.png",
      alt: "Alfred case study with an illustrated question bubble and branching request paths",
    },
    sections: [
      {
        title: "Why I built Alfred",
        text: "A visitor might want to know what FileSling transfers or which projects involve data engineering. I wanted the answer to point them toward work they could read for themselves. A public endpoint also invites repeated questions, automated traffic, and overlapping requests. I designed the controls around deciding when a request can reach the model.",
      },
      {
        title: "Following a question",
        text: "The React and TypeScript interface sends the question through API Gateway to a Python Lambda. Terraform defines the AWS infrastructure. For “What is FileSling for?”, Lambda first checks that the service is enabled and validates the request. It verifies Cloudflare Turnstile on the server, then admits the visitor through DynamoDB. A deterministic reply can return early. Otherwise, a supported question can hit the answer cache before the service fetches public knowledge from S3. On the generation path, it counts tokens for the prepared payload, reserves capacity transactionally, and submits the same payload to Amazon Nova Lite through Bedrock. It validates the reply and only tries to cache a complete answer to an eligible question.",
        illustration: "alfred-flow",
      },
      {
        title: "An API request and a model attempt are different events",
        text: "DynamoDB admission counts verified requests against short-window and daily visitor limits, even when the reply is cached. Visitors sharing a network address can share a limit. Model reservations use separate hourly, daily, and monthly UTC allowances across visitors. I reserve before generation because two simultaneous requests could both see the last slot as available. A conditional transaction increments all three counters together and claims the operation ID, so a duplicate operation cannot reserve again. The reservation stays counted if the model fails or a deadline prevents generation after reservation.",
        illustration: "request-accounting",
      },
      {
        title: "Bounding the expensive path",
        text: "I bound input and output tokens and check remaining execution time before expensive steps, including crossing into a new accounting hour. The cache is reserved for a small set of standard public questions, and revisions of the model, prompt, or knowledge separate answer keys. Cache hits skip token counting and generation. A failed token check can return a local fallback, while rate limits and provider errors give the interface a reason to offer the project links. Budget alerts help monitor spending. Reservations govern generation attempts, while other services and billing behavior remain outside those allowances.",
      },
      {
        title: "What Alfred can read",
        text: "The generation path reads a revision-pinned object of curated public portfolio records from S3. It ranks records by matches in titles, summaries, and topic terms, then sends up to three public summaries with the question. The request contains the visitor's question and selected public context, so the interface asks visitors to leave out confidential information. Coverage is limited to the curated records and their wording. The model can still return an inaccurate answer, and I use the project pages as the reference.",
      },
      {
        title: "What I can verify offline",
        text: "The source and offline tests describe the admission, cache, reservation, and fallback paths. Live token-count compatibility, cloud permissions, billing coverage, and service availability require separate verification. The live demo remains paused. The portfolio and the request scenarios on this page are available independently of Bedrock.",
      },
      {
        title: "When the model couldn't count tokens",
        text: "My original design checked the number of input tokens before allowing a model request. During deployment testing, I discovered that the selected Amazon Nova Lite model didn't support the token-counting operation I needed. I changed the accounting strategy to reserve a conservative cost allowance before each inference attempt. The application also limits request size, generated output and the number of attempts across all visitors. This approach sacrifices some available capacity in exchange for more predictable spending.",
      },
    ],
  },
  maccleaner: {
    title: "How do you clean up a Mac without deleting something important?",
    intro:
      "I built MacCleaner to see where my storage was going and make my own decisions about what to remove. Finding large files was straightforward. Deciding which files the app should even offer for cleanup was the more interesting problem.",
    description:
      "How I built a native SwiftUI disk analyzer and cleanup tool with exact-path rules, explicit review, and final validation before moving items to Trash.",
    social: {
      image: "/projects/maccleaner/social-preview.png",
      alt: "MacCleaner case study with an illustrated storage window and review rows",
    },
    sections: [
      {
        title: "From a full disk to a decision",
        text: "Application data and developer caches accumulate in places I rarely browse. A generated build directory can be large and disposable, while a similarly sized archive may be the only copy of a build. I wanted a way to see both and understand the consequences before choosing what to remove.",
      },
      {
        title: "Reading storage with native tools",
        text: "I built the interface with SwiftUI and kept filesystem work in a separate Swift Package Manager target. Foundation and native filesystem APIs read volume capacity and scan the home directory. The app runs offline on macOS 14 and later on Intel or Apple Silicon, uses local settings, and has no third-party packages or telemetry. The interface groups storage by category, supports expandable folders, search, sorting, and large-file discovery, and can reveal a result in Finder. A scan reports progress and access issues and can be canceled.",
        illustration: "mac-preview",
      },
      {
        title: "What the rules recognize",
        text: "The bundled JSON catalog matches exact paths relative to the home directory. For example, Library/Developer/Xcode/DerivedData is a conditional candidate for regenerable indexes and output, while Library/Developer/Xcode/Archives is protected. The scanner can also identify Swift Package .build directories in its discovery scope. User exclusions and protected paths narrow what can be reviewed. Unknown items and large-file findings stay informational. App-associated data has its own review and conservative defaults for preferences, containers, and other persistent data.",
      },
      {
        title: "Eligibility requires a separate check",
        text: "Read-only scans tell me what the tool could inspect. Cleanup eligibility also depends on the exact rule, protected contents, and whether inspection finished. The app leaves every item unselected because the user knows whether an apparently regenerable cache is worth keeping. After selection and confirmation, it checks the contents again in the background. Immediately before asking Finder to move the item to Trash, it rechecks the exact approved path, parent, allowed root, and path components. Scans skip symbolic-link descendants, and validation refuses symbolic links in the approved path. Hard links are deduplicated within directory totals. Protected content or an incomplete inspection blocks cleanup. The app records each outcome locally, including failures.",
        illustration: "cleanup-flow",
      },
      {
        title: "Keeping the window responsive",
        text: "I put traversal, indexing, and large-file filtering in background tasks and publish updates on the main actor. The home snapshot stores up to 100,000 entries before becoming partial. Candidate measurement and final inspection each have a 100,000-entry limit. The folder browser displays up to 2,000 rows and the large-file view up to 200. These are work and display limits. Progress, cancellation, and partial scan status show when the tool has finished only part of the job.",
      },
      {
        title: "Applications and possible leftovers",
        text: "The app reads bundles directly under the system-wide and user Applications folders. It uses bundle identifiers to look for exact matches in common Library locations, with app removal and data removal as separate choices. A Library folder with a bundle-like name and no installed match can appear as a possible orphan. That can be a false positive, so the orphan view provides a reason and a Finder link for inspection.",
      },
      {
        title: "What the estimates leave open",
        text: "Allocated size accounts for sparse files better than logical length. APFS clones and shared content can still make reclaimable space smaller than the estimate. Permission errors can leave gaps, and optional Full Disk Access may improve visibility. The tool reports observed access errors and cannot infer the setting with certainty. A filesystem change between the final check and the Trash operation remains possible. The build script produces an ad-hoc signed bundle for local use. Developer ID signing and notarization remain open. I used a similar design principle in FileSling: make the result of each file operation visible so the user can decide what to do next.",
        illustration: "mac-build",
      },
    ],
  },
} satisfies Record<string, StoryContent>;
