# **Architectural Implementation Framework for African-Centric Sovereign Digital Systems Using Bun, Vanilla JavaScript, and Google Antigravity**

The contemporary software engineering landscape is witnessing a pivot from generalized, abstraction-heavy development towards sovereign, performant, and culturally resonant systems. This shift is particularly critical within the African context, where mobile-first constraints, varied bandwidth availability, and a rich history of mathematical and symbolic complexity necessitate a framework that is both lean and expressive. The convergence of the Bun runtime, the native power of Visual Studio Code-forked Google Antigravity, and the raw efficiency of Vanilla JavaScript provides the necessary primitives to construct such a framework. This report delineates the technical architecture, implementation pathways, and cultural integration strategies required to establish an African-centric full-stack environment.

## **The Foundation of Sovereign Performance: Bun Runtime Architecture**

The selection of the Bun runtime as the foundational execution environment for an African-centric framework is predicated on its all-in-one philosophy and its optimization for modern hardware architectures.1 Bun represents a departure from the fragmented Node.js ecosystem, integrating a fast JavaScript runtime, a native bundler, a test runner, and a package manager into a single binary.1 This integration reduces the "dependency tax" that often hampers development in regions with limited infrastructure, allowing for a more streamlined and reliable development cycle.3

### **High-Performance HTTP and Routing Mechanisms**

At the core of the framework is Bun.serve(), which leverages the uWebSockets tree-based approach to provide high-concurrency HTTP and WebSocket capabilities.4 For an African-centric framework, performance on ARM-based mobile processors and low-power devices is a primary consideration. Bun addresses this through SIMD-accelerated (Single Instruction, Multiple Data) route parameter decoding and JavaScriptCore structure caching.4 This ensures that routing logic, which typically incurs significant overhead in traditional frameworks, is executed at near-native speeds.

| Bun Server Capability  | Technical Implementation                                 | Practical Implication                                                   |
| :--------------------- | :------------------------------------------------------- | :---------------------------------------------------------------------- |
| **Route Dispatching**  | Zero-allocation dispatch for static responses 4          | 15% performance improvement for health checks and static assets.4       |
| **File Handling**      | Bun.file() with built-in 404 and Last-Modified support 4 | Efficient memory usage through buffered streaming and backpressure.4    |
| **Parameter Decoding** | SIMD-accelerated logic 4                                 | Faster resolution of complex dynamic URL structures on modern CPUs.4    |
| **Interoperability**   | Native fetch-handler fallback 4                          | Seamless integration with custom middleware and third-party libraries.5 |

The framework utilizes Bun's FileSystemRouter to provide a Next.js-style file-based routing system.6 This allows the directory structure of the project to mirror the navigation of the application, a concept that resonates with the orderly and hierarchical urban designs found in many traditional African cultures.6 The router automatically handles dynamic parameters—such as \[slug\].tsx—and parses query strings, returning them in a structured params or query object.6

### **Integrated Full-Stack Development and Bundling**

The framework adopts Bun's integrated dev server, which allows for the direct import of HTML files as routes.8 When an HTML file is imported into a server-side script, Bun lazily bundles any referenced JavaScript, TypeScript, or CSS files into a manifest object.8 This "ahead-of-time" bundling ensures that the final output is minified and optimized for production without requiring complex external build pipelines.8

In development mode, the framework enables hot module reloading (HMR) and source map generation, providing instant feedback loops for UI iterations.2 This is particularly useful for "vibe coding," where developers can rapidly experiment with African-inspired patterns and layouts, seeing the changes reflected immediately in the browser.10

## **Agentic Orchestration via Google Antigravity**

The implementation of a culturally nuanced framework is significantly enhanced by Google Antigravity, an agentic development platform designed for the era of AI-driven engineering.10 Antigravity is not merely an IDE with a chatbot; it is a dedicated platform for orchestrating multiple intelligent agents that can autonomously plan and execute multi-step software tasks across the editor, terminal, and browser.10

### **Bifurcated Interface: Editor and Manager Views**

Antigravity alters the traditional development workflow by bifurcating the user experience into an Editor View and an Agent Manager View.14 The Editor View maintains the familiar VS Code environment, while the Manager View serves as a "Mission Control" for high-level orchestration.10 This allows the lead architect to dispatch specialized agents to handle different facets of the framework implementation concurrently.

| Antigravity View     | Primary Function                                     | Interaction Model                                                                    |
| :------------------- | :--------------------------------------------------- | :----------------------------------------------------------------------------------- |
| **Editor View**      | Code refinement and individual contribution 14       | Direct text manipulation and local agent nudging.15                                  |
| **Manager View**     | High-level task delegation and orchestration 14      | Defining objectives like "Refactor the auth module" or "Update the CSS variables".16 |
| **Agent Side Panel** | Contextual assistance within the current file 10     | Real-time suggestions and code completion.17                                         |
| **Artifacts Pane**   | Verification of agent-generated plans and results 12 | Reviewing task lists, implementation plans, and browser recordings.12                |

### **Autonomy Levels and Policy Configuration**

For a framework that prioritizes cultural identity and security, Antigravity’s configurable autonomy modes are essential.14 The platform offers four distinct modes that govern how agents interact with the codebase and the host environment:

- **Agent-Driven Development**: The agent operates with maximum autonomy, frequently making decisions about file edits and terminal commands without pausing for review.16
- **Review-Driven Development**: This is the recommended mode for critical architectural paths, where the agent generates detailed implementation plans and waits for human approval before execution.16
- **Secure Mode**: Enhances security by restricting the agent's access to external resources and sensitive local operations.16
- **Custom Configuration**: Allows developers to mix and match autonomy levels based on the risk profile of specific tasks, such as boilerplate scaffolding versus payment refactoring.13

The system’s ability to generate "Artifacts"—tangible deliverables such as browser recordings and task lists—is a revolutionary step for verifying agentic work.12 If an agent is tasked with implementing a Tanzanian Kitenge-inspired grid, it will provide a recording of its browser session and screenshots of the UI state, allowing the architect to verify the visual fidelity without having to manually run the application.12

## **Native Reactivity and the Vanilla JavaScript Core**

To maintain a lean footprint and avoid the bloat of modern enterprise frameworks, the architecture relies on Vanilla JavaScript and native browser APIs.3 Reactivity is implemented using the Proxy and Reflect APIs, which allow for fine-grained state tracking without a virtual DOM.18

### **Proxy-Based State Management**

The core of the framework’s state engine is a reactive store that intercepts property access and assignment.19 A recursive createReactiveState function ensures that even deeply nested objects and arrays are tracked.19 This approach allows for a "meager" footprint—sometimes as small as 132 bytes—while providing features like computed properties and automatic DOM updates.18

The mathematical logic for the state engine follows a simple loop where state changes trigger UI updates through a subscriber pattern.20 By using Reflect.get and Reflect.set, the framework ensures consistency and simplifies interaction with the proxied objects.19

![][image1]

### **Web Components and the Shadow DOM**

Modularity is achieved through standard Web Components, encompassing Custom Elements, the Shadow DOM, and HTML Templates.3 This allows for the creation of encapsulated UI fragments, such as \<kanga-card\> or \<maasai-header\>, where styles and logic are scoped to the component, preventing leakage into the global document.3 The use of \<slot\> elements enables a declarative way to compose components, providing the "component scope" expected in modern development without the overhead of external libraries.3

## **African Semiotics and Design System Integration**

An African-centric framework must integrate the continent's rich visual and mathematical heritage into its design tokens and layout logic.7 This involves a systematic translation of textiles like Kanga and Kitenge into a digital-first design system.24

### **Fractal Geometry and Fibonacci Scaling**

Unlike Western design, which is often orthogonal, traditional African urban and artistic designs are frequently constructed using fractal geometry—repetition across multiple scales.7 The framework’s design system uses Fibonacci sequences to define its spacing and typography scales, ensuring that the UI feels organic and culturally aligned.7

| Scaling Token      | Mathematical Basis               | Application                                     |
| :----------------- | :------------------------------- | :---------------------------------------------- |
| **Base Unit**      | **![][image2]** (Golden Ratio) 7 | Foundation for all layout proportions.          |
| **Spacing Scale**  | **![][image3]** (Fibonacci) 7    | Margins, padding, and gutter widths.            |
| **Font Hierarchy** | Fractal scaling 7                | Relative sizing between headings and body text. |

### **Cultural Color Symbolism and Patterns**

The framework includes pre-defined color palettes derived from specific East and South African cultural contexts.23 These are not merely aesthetic choices but are semiotically rich symbols.23

| Cultural Context | Color      | Symbolism and Meaning                    |
| :--------------- | :--------- | :--------------------------------------- |
| **Ndebele**      | **Yellow** | Fertility and hope.23                    |
| **Ndebele**      | **Green**  | Land and agriculture.23                  |
| **Maasai**       | **Red**    | Bravery, strength, courage, and unity.27 |
| **Maasai**       | **White**  | Peace, purity, health, and cows' milk.27 |
| **Maasai**       | **Blue**   | Energy and the sky (rain).27             |
| **Maasai**       | **Black**  | Wisdom, holiness, and the "Black God".27 |
| **Yoruba**       | **White**  | Purity and spirituality.26               |

The Kanga textile is particularly unique for its _jina_—a printed Swahili proverb.24 The framework’s card components include a "proverb slot" that allows developers to integrate social commentary or metadata, mirroring the way kangas serve as "wearable poetry" and a means of discreet communication within the community.24

### **Procedural SVG Motif Generation**

To avoid large asset payloads, the framework implements a procedural engine for generating tiling SVG patterns based on traditional motifs.32 By using JavaScript to calculate polygon vertices, the engine can create intricate, lightweight backgrounds for UI elements.32

The vertex calculation for a polygon with ![][image4] sides and radius ![][image5] centered at ![][image6] is:

![][image7]  
![][image8]  
where ![][image9] is the current vertex index.32 These polygons are then tiled and rotated within an SVG \<pattern\> element to create Maasai Shuka tartan effects or Kitenge floral geometries.29 This approach allows for endless variation in design while maintaining minimal byte-size footprints, crucial for low-bandwidth environments.

## **Implementation Path: A Modular Roadmap**

Starting the implementation of this framework requires a coordinated effort across the backend runtime, the AI-assisted environment, and the design system.

### **Phase 1: Environment and Core Backend Initialization**

The first phase involves setting up the development environment using Bun and configuring Google Antigravity to manage the agentic workflow.

1. **Project Initialization**: Create a new project directory and run bun init to set up the basic package structure.1
2. **Antigravity Configuration**: Download the Antigravity preview and sign in with a Google AI Pro or Ultra account to unlock higher rate limits and priority access.17
3. **Global and Workspace Rules**: Define framework-specific rules in \~/.gemini/GEMINI.md and .agent/rules/.16 Rules should include: "Use native ESM for all modules," "Prioritize CSS variables for styling," and "Follow the African fractal scaling guide".7
4. **Backend Scaffolding**: Use Bun.serve to create the initial server.4 Use an agent in Antigravity to scaffold the FileSystemRouter setup in a /pages or /api directory.6

### **Phase 2: Reactive UI and Design Token Development**

Phase 2 focuses on building the frontend core and the design system using CSS variables and Vanilla JS components.

1. **State Management Implementation**: Implement the Proxy-based reactive state system.19 Ensure that the agent uses Reflect methods for robust operations.19
2. **CSS Variable System**: Define a global :root stylesheet with variables for the cultural color palettes and Fibonacci spacing units.7
3. **Encapsulated Components**: Develop a set of base Web Components.3 Use Antigravity to generate the boilerplate for components like AF-Card, AF-Button, and AF-Proverb-Display, ensuring they use the Shadow DOM for style isolation.3

### **Phase 3: Cultural Pattern Engine and Integration**

The final phase brings the African semiotics into the technical framework through procedural generation and cultural rules.

1. **SVG Generator Logic**: Implement the procedural polygon and pattern generator in Vanilla JS.32 Create a kitenge.js utility that returns data URLs of generated SVG patterns for use as CSS backgrounds.34
2. **Maasai Shuka Tartan Logic**: Develop the specific logic for Maasai Shuka patterns using overlapping horizontal and vertical stripes with alpha blending to simulate twill weaving.34
3. **Workflow Automation**: Define Antigravity workflows in .agent/workflows/ for common tasks like "Generate a new component with Ndebele styling" or "Run performance audit for low-bandwidth mobile".14

## **Economic and Scale Considerations**

For a framework intended for wide adoption, sustainability and scaling are paramount. This involves choosing a licensing model that protects the community and understanding the resource costs of AI-driven development.

### **Dual Licensing Strategy**

> **Superseded:** AfriCode is MIT licensed as of 5.0.14. The dual AGPL/commercial
> model described below was never adopted. See `LICENSE`.

The framework adopts a dual licensing model, often referred to as "Multi-licensing".42 It is distributed under the AGPL (Affero General Public License) for open-source and non-commercial use, which requires that any modifications used over a network must be made public.42 For commercial entities that wish to integrate the framework into proprietary, closed-source products, a commercial license is offered, providing a revenue stream for the framework's ongoing development.42

| Licensing Model | User Type                                          | Obligations and Benefits                                                    |
| :-------------- | :------------------------------------------------- | :-------------------------------------------------------------------------- |
| **AGPL v3**     | Open-source developers, researchers, hobbyists.42  | Free use; must open-source derivative works and network services.42         |
| **Commercial**  | Enterprises, startups with proprietary products.42 | Paid license; allows private modifications and provides priority support.42 |

### **Scaling with Google AI Tiers**

As the project scales, the complexity of agentic orchestration requires higher resource limits. Google Antigravity’s tiered system through Google One (Pro and Ultra) provides the necessary infrastructure for professional development.17

| Feature                | Individual (Free)             | AI Pro ($19.99/mo)                       | AI Ultra ($249.99/mo)                                        |
| :--------------------- | :---------------------------- | :--------------------------------------- | :----------------------------------------------------------- |
| **Rate Limits**        | Weekly-based refresh cycle.35 | 5-hour refresh cycle; priority access.35 | Highest refresh rates; first access to new models.17         |
| **Agent Capabilities** | Basic task orchestration.17   | Expanded concurrent task limits.45       | Highest task and concurrency limits (Jules, Jules).36        |
| **Model Access**       | Gemini 3 Pro and Flash.17     | Expanded access to frontier models.45    | Access to Deep Think and Gemini Agent.36                     |
| **Support Tools**      | Basic browser integration.11  | Access to Flow and Whisk video tools.36  | Highest limits for all agentic tools and multimodal input.36 |

Ultra access is particularly vital for large-scale repo analysis, as Gemini 3 Pro natively handles a 1-million-token context window, allowing it to understand the architectural patterns and dependency trees of an entire monorepo without truncation.13

## **Future Outlook: The Evolution of Agentic Development**

The integration of Bun, Vanilla JavaScript, and Google Antigravity represents more than a technical stack; it is the beginning of an "agent-first" era of development.12 In this paradigm, the developer’s role shifts from writing syntax to supervising a fleet of specialized agents that possess deep knowledge of specific domains, such as security, performance, or cultural semiotics.15

The framework’s future will likely involve the creation of "Cultural Agent Skills"—pre-packaged task definitions that allow agents to automatically verify if a project adheres to specific African design principles or ethical standards.14 As these agents continue to learn from the framework’s evolving codebase, the speed of implementation will accelerate, enabling the rapid creation of high-quality, culturally significant applications that can compete on the global stage.10

Ultimately, this architectural roadmap provides a clear path to starting a sovereign digital system that is technically superior and culturally authentic, leveraging the best of modern AI and high-performance runtimes to serve the unique needs of the African continent.2

#### **Works cited**

1. Building a Full-Stack App with Bun.js, React and Drizzle ORM, accessed January 25, 2026, [https://awplife.com/building-full-stack-app-with-bun-js-react-drizzle/](https://awplife.com/building-full-stack-app-with-bun-js-react-drizzle/)
2. Bun — A fast all-in-one JavaScript runtime, accessed January 25, 2026, [https://bun.com/](https://bun.com/)
3. Vanilla JS Is Pretty Much All You Need for Web Development | by Shubham Sharma, accessed January 25, 2026, [https://medium.com/@ss-tech/vanilla-js-is-pretty-much-all-you-need-for-web-development-fc8ecd8f2cd3](https://medium.com/@ss-tech/vanilla-js-is-pretty-much-all-you-need-for-web-development-fc8ecd8f2cd3)
4. Routing \- Bun, accessed January 25, 2026, [https://bun.com/docs/runtime/http/routing](https://bun.com/docs/runtime/http/routing)
5. Middleware Support for Bun.serve · Issue \#17608 · oven-sh/bun \- GitHub, accessed January 25, 2026, [https://github.com/oven-sh/bun/issues/17608](https://github.com/oven-sh/bun/issues/17608)
6. File System Router \- Bun, accessed January 25, 2026, [https://bun.sh/docs/api/file-system-router](https://bun.sh/docs/api/file-system-router)
7. Graphic Design / African Patterns: Identity, Value and Implications ..., accessed January 25, 2026, [https://medium.com/@ontapravas/graphic-design-african-patterns-identity-value-and-implications-108fd090f1b9](https://medium.com/@ontapravas/graphic-design-african-patterns-identity-value-and-implications-108fd090f1b9)
8. Fullstack dev server \- Bun, accessed January 25, 2026, [https://bun.com/docs/bundler/fullstack](https://bun.com/docs/bundler/fullstack)
9. Bundler \- Bun, accessed January 25, 2026, [https://bun.com/docs/bundler](https://bun.com/docs/bundler)
10. Google just made its own Visual Studio Code \- How-To Geek, accessed January 25, 2026, [https://www.howtogeek.com/google-just-made-its-own-visual-studio-code-fork/](https://www.howtogeek.com/google-just-made-its-own-visual-studio-code-fork/)
11. I'm ready to try Google's Antigravity coding tool, and these new usage limits are my green light \- Chrome Unboxed, accessed January 25, 2026, [https://chromeunboxed.com/im-ready-to-try-googles-antigravity-coding-tool-and-these-new-usage-limits-are-my-green-light/](https://chromeunboxed.com/im-ready-to-try-googles-antigravity-coding-tool-and-these-new-usage-limits-are-my-green-light/)
12. Build with Google Antigravity, our new agentic development platform, accessed January 25, 2026, [https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/](https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/)
13. Google Antigravity: The Agentic IDE Changing Development Work \- Index.dev, accessed January 25, 2026, [https://www.index.dev/blog/google-antigravity-agentic-ide](https://www.index.dev/blog/google-antigravity-agentic-ide)
14. Tutorial : Getting Started with Google Antigravity | by Romin Irani \- Medium, accessed January 25, 2026, [https://medium.com/google-cloud/tutorial-getting-started-with-google-antigravity-b5cc74c103c2](https://medium.com/google-cloud/tutorial-getting-started-with-google-antigravity-b5cc74c103c2)
15. I replaced VS Code with Google's Antigravity and the results actually shocked me, accessed January 25, 2026, [https://www.xda-developers.com/replaced-vs-code-with-googles-antigravity/](https://www.xda-developers.com/replaced-vs-code-with-googles-antigravity/)
16. Getting Started with Google Antigravity, accessed January 25, 2026, [https://codelabs.developers.google.com/getting-started-google-antigravity](https://codelabs.developers.google.com/getting-started-google-antigravity)
17. Google Antigravity Pricing, accessed January 25, 2026, [https://antigravity.google/pricing](https://antigravity.google/pricing)
18. Build a light and global state system \- Piccalilli, accessed January 25, 2026, [https://piccalil.li/blog/build-a-light-and-global-state-system/](https://piccalil.li/blog/build-a-light-and-global-state-system/)
19. Reactive State Management using Proxy and Reflect in JavaScript \- Medium, accessed January 25, 2026, [https://medium.com/@rahul.jindal57/reactive-state-management-using-proxy-and-reflect-in-javascript-1cbdcb79d017](https://medium.com/@rahul.jindal57/reactive-state-management-using-proxy-and-reflect-in-javascript-1cbdcb79d017)
20. Reactivity Without a Framework: What Native JS Can Do Today \- OpenReplay Blog, accessed January 25, 2026, [https://blog.openreplay.com/reactivity-without-framework-native-js/](https://blog.openreplay.com/reactivity-without-framework-native-js/)
21. Reactive Data With JavaScript Proxies \- DEV Community, accessed January 25, 2026, [https://dev.to/oculus42/reactive-data-with-javascript-proxies-30l9](https://dev.to/oculus42/reactive-data-with-javascript-proxies-30l9)
22. Why I Built a 3.5KB Reactive JavaScript Framework | Medium, accessed January 25, 2026, [https://medium.com/@benkhalife/why-i-built-a-3-5kb-reactive-framework-53023b44970d](https://medium.com/@benkhalife/why-i-built-a-3-5kb-reactive-framework-53023b44970d)
23. Motifs and Ornamentations: Inspirations Behind the Colors of African Traditional Architecture, accessed January 25, 2026, [https://www.archdaily.com/1005269/motifs-and-ornamentations-inspirations-behind-the-colors-of-africa-traditional-architecture](https://www.archdaily.com/1005269/motifs-and-ornamentations-inspirations-behind-the-colors-of-africa-traditional-architecture)
24. Traditional Clothing in Zanzibari Culture \- Beach Safari, accessed January 25, 2026, [https://beachsafari.com/en/kb/traditional-clothing-in-zanzibari-culture](https://beachsafari.com/en/kb/traditional-clothing-in-zanzibari-culture)
25. Tanzania Pattern: Over 7460 Royalty-Free Licensable Stock Illustrations & Drawings, accessed January 25, 2026, [https://www.shutterstock.com/search/tanzania-pattern?image_type=illustration](https://www.shutterstock.com/search/tanzania-pattern?image_type=illustration)
26. Exploring Symbolism & Colours in African Textiles and Cultures \- Eva Sonaike, accessed January 25, 2026, [https://evasonaike.com/blogs/evasonaikeblog/exploring-symbolism-colours-in-african-textiles-and-cultures](https://evasonaike.com/blogs/evasonaikeblog/exploring-symbolism-colours-in-african-textiles-and-cultures)
27. What Do Maasai Bead Colors Mean? Complete Guide to Maasai Jewelry & Symbolism (2026) \- Visit Natives, accessed January 25, 2026, [https://www.visitnatives.com/post/what-do-the-colors-of-maasai-beads-mean-explore-the-traditions-of-color-symbolism-in-authentic-maas](https://www.visitnatives.com/post/what-do-the-colors-of-maasai-beads-mean-explore-the-traditions-of-color-symbolism-in-authentic-maas)
28. Maasai Clothing & Jewelry: What do the colors mean? \- Adumu Safaris, accessed January 25, 2026, [https://adumusafaris.com/maasai-clothing-jewelry-what-do-the-colors-mean/](https://adumusafaris.com/maasai-clothing-jewelry-what-do-the-colors-mean/)
29. Shuka Fabric: A Colorful Canvas of Maasai Identity, accessed January 25, 2026, [https://www.thecolorfulcloth.com/2024/06/shuka-fabric-colorful-canvas-of-maasai.html](https://www.thecolorfulcloth.com/2024/06/shuka-fabric-colorful-canvas-of-maasai.html)
30. Decoding The Maasai Colours \- Google Arts & Culture, accessed January 25, 2026, [https://artsandculture.google.com/story/decoding-the-maasai-colours-project-fuel/5QVhnhhybJEfbg?hl=en](https://artsandculture.google.com/story/decoding-the-maasai-colours-project-fuel/5QVhnhhybJEfbg?hl=en)
31. Discover the Beauty and Versatility of the Tanzanian Kanga at True Tanzania Art and Culture Boutique, accessed January 25, 2026, [https://www.exploretruetanzania.com/blog-post](https://www.exploretruetanzania.com/blog-post)
32. SVG Pattern Generator \- Yiren Wang, accessed January 25, 2026, [https://yiren-wang.com/javascript-practice-svg-pattern-generator/](https://yiren-wang.com/javascript-practice-svg-pattern-generator/)
33.
34. How We Created a Static Site That Generates Tartan Patterns in SVG \- CSS-Tricks, accessed January 25, 2026, [https://css-tricks.com/how-we-created-a-static-site-that-generates-tartan-patterns-in-svg/](https://css-tricks.com/how-we-created-a-static-site-that-generates-tartan-patterns-in-svg/)
35. Google Boosts Antigravity Rate Limits for Paid AI Subscribers | The Tech Buzz, accessed January 25, 2026, [https://www.techbuzz.ai/articles/google-boosts-antigravity-rate-limits-for-paid-ai-subscribers](https://www.techbuzz.ai/articles/google-boosts-antigravity-rate-limits-for-paid-ai-subscribers)
36. Google AI Ultra for Business \- Google Workspace Admin Help, accessed January 25, 2026, [https://support.google.com/a/answer/16345165?hl=en](https://support.google.com/a/answer/16345165?hl=en)
37. Building Design Systems with CSS Variables \- Gorilla Logic, accessed January 25, 2026, [https://gorillalogic.com/building-design-systems-with-css-variables/](https://gorillalogic.com/building-design-systems-with-css-variables/)
38. How to create a CSS design system from scratch? \- Terluin Webdesign, accessed January 25, 2026, [https://www.terluinwebdesign.nl/en/blog/how-to-create-a-css-design-system-from-scratch/](https://www.terluinwebdesign.nl/en/blog/how-to-create-a-css-design-system-from-scratch/)
39. pengzhanbo/geo-pattern-ts: Generate beautiful SVG patterns \- GitHub, accessed January 25, 2026, [https://github.com/pengzhanbo/geo-pattern-ts](https://github.com/pengzhanbo/geo-pattern-ts)
40. Free Tartan Design Tool \- CLAN, accessed January 25, 2026, [https://clan.com/tartandesigner](https://clan.com/tartandesigner)
41. Tutorial : Getting Started with Google Antigravity Skills \- Medium, accessed January 25, 2026, [https://medium.com/google-cloud/tutorial-getting-started-with-antigravity-skills-864041811e0d](https://medium.com/google-cloud/tutorial-getting-started-with-antigravity-skills-864041811e0d)
42. What is dual licensing in open-source projects? \- Milvus, accessed January 25, 2026, [https://milvus.io/ai-quick-reference/what-is-dual-licensing-in-opensource-projects](https://milvus.io/ai-quick-reference/what-is-dual-licensing-in-opensource-projects)
43. OSS licenses part 6: license compatibility and dual licensing \- OpenText Core Software Composition Analysis (SCA) Documentation, accessed January 25, 2026, [https://docs.debricked.com/opentext-core-sca-blogs/blogs/oss-licenses-part-6-license-compatibility-and-dual-licensing](https://docs.debricked.com/opentext-core-sca-blogs/blogs/oss-licenses-part-6-license-compatibility-and-dual-licensing)
44. The Risks of Dual Licensing in The Pioneering Landscape of Contemporary Open Source. 2025 Update | Traverse Legal, accessed January 25, 2026, [https://www.traverselegal.com/blog/dual-licensing-open-source/](https://www.traverselegal.com/blog/dual-licensing-open-source/)
45. Google AI Plans with Cloud Storage, accessed January 25, 2026, [https://one.google.com/about/google-ai-plans/](https://one.google.com/about/google-ai-plans/)
46. Google Antigravity (Public Preview): What It Is, How It Works, and What the Limits Really Mean \- DEV Community, accessed January 25, 2026, [https://dev.to/blamsa0mine/google-antigravity-public-preview-what-it-is-how-it-works-and-what-the-limits-really-mean-4pe](https://dev.to/blamsa0mine/google-antigravity-public-preview-what-it-is-how-it-works-and-what-the-limits-really-mean-4pe)
47. Is Google Antigravity Free? Pricing & Limits Explained \- Skywork.ai, accessed January 25, 2026, [https://skywork.ai/blog/antigravity-pricing/](https://skywork.ai/blog/antigravity-pricing/)
48. Google AI Pro and Ultra subscribers now have higher rate limits for Google Antigravity., accessed January 25, 2026, [https://blog.google/feed/new-antigravity-rate-limits-pro-ultra-subsribers/](https://blog.google/feed/new-antigravity-rate-limits-pro-ultra-subsribers/)
49. Google Antigravity vs GitHub Copilot: Why I'm Team Antigravity Now \- DEV Community, accessed January 25, 2026, [https://dev.to/this-is-learning/google-antigravity-vs-github-copilot-why-im-team-antigravity-now-fco](https://dev.to/this-is-learning/google-antigravity-vs-github-copilot-why-im-team-antigravity-now-fco)

[image1]: data:image/png;base64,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
[image2]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEcAAAAVCAYAAAAU9vPjAAAB2klEQVR4Xu2WPUscURSGX4kKQcRPENEq2mihhWArEUGDprERP9DCnyAiqJVYiFiIBEQtki6QQkiliIUEEUExlYmN2NhYWNqq78uZ2Z25Oy5Wyyx7H3hY7pm7A/fMuedewOPxFJgKWuUGPcZkoCeBFdrjBj1AHd0Jfj0O3XTDDb6D2sB8lNFKN1gMfKBtdJWu04b44zdppWf0JfA/7YclwkVzp9xgmlFSxuk/ukwP6BI9pD9pTXZqDh/pD/oF9h4lpIue031YMkL0bJ6ORWKpRkf2Nj2m9Yj3Gy1cCdpEchWIT3TGDSKb8Ed6QnfpX/oL+ZOdKuboPW0Pxh2wfhMmY4Fe08Zg7KKFtrjBCLorfaWLsNNPSSsKmmD94RuyyRhF/H6zRW9hc99C/x2CVZkqcAJWdUmoj/W5wTSiL/kES0hI9H6jqlDvUN8pz8zIRdV3SWdhiVXPukFyU9a7NS/1aAupJ6jsRTWsUsL7jRrnA+0NxkmoonSyqXdF6aRX9DfsatAM+winyG7hVKNqUDP+DluckrUG+9qD9I4OZ2Yno4WPuMEAba1pWBU90z+wpBUNapg6jS7oEWx7aCvtIX4MlzSqHCXpM4roRCkUbr/xRAj7jSeBAcSP9JLmFX2AQWIum8U3AAAAAElFTkSuQmCC
[image3]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHQAAAAUCAYAAABcbhl9AAAELElEQVR4Xu2YX6hVRRTGV2RgqGVqSmB4FVETJEVRihINFX0QJBUFXySQQMRKyUhQruSLYEUgGNGLRuCDUCCKoojkg2KiFEovShb9oZcEMSlB7fu59njn7HvP2bPPmfsi54OPe+7ac74ze9afWTNmXXTRRRdddNFFLvSIa8vGNtBjnem8IO4QvxB3iZMbHycj1tkqvtj4OAkzxNXiWPEJcbj4urguHpSIZ8R3zOfDvNqZTyVeEjeKp8V74oHGx8nIpTNXPGm+aC+LR8UH5g5hQVOxXDxmrvG8+JH4r/hmPCgBBCa/H/NXcWY8KAETxBPiUvNAWyD+YPXnUwkcsUJ8VfzN2ndEDp2nxW/Ft8QnC9to8YL4jzi7sFVhqHkg3BRnFbZJ4p/iVXFMYUsBgXG94HnzDCPT6oBA3Gf9nYdzvxOfLdmzgKj5xdpzRIxOdMJ3b5lnVsB288zYEtlaAYd+Y14pFhS28eaBhmPGFbYU4NAPysaaoEyfEdc3mh8G6EWrN59kdOKIGJ3oPCV+Zl6a0AlgQXFonYXFqWR3KNNkw33xS3FIGJSAHA7l9w6Ld8X3zd+TeX0o7i+eZ0cnjoiRSycgLEacbXVBdlLavi8+1wEO5V2Om2f3z+IG69sSUkFvwBZAYLKFfGpeRQal3IJcjsilEzDPfP+kMySy64DO9Kx5qb1kXsZDxqYCh9LojSr+p+NGb5vV11oo/md9zdVO875hUJDLEbl0ANF7SvxKHFZ6VhdviHfEXqsXGJRuGIATvzZ36sTIXgW6YoKKxpFSS8XBqQdtkJyayxG5dFj0z8VPLM8LjzDPVhZycelZXfBuOGNZ+UETUClwZtzlThcvm+/r7O/ZkcsROXSCM4nksFdxLFryaERrkNm95od/MiogOCK1yZki/i4escagCjqU4xTg+CvW/7hEd/uTpc+nFqocQesdd43N0KkOdi4R3is+B7xtjRE+suBAYKFZcObBfEA4OmBHK6CVDscK9u/YocyJkls+F7fSYT40ZM+V7EErdT6AYOeSonLbCI7gB8qLjQO41WBDf6X0rIxOdBi/3nyvY4/iRibwb/G1YtxU8a9izMTCFoOFZvxu63txmpk/zDMidLpVOmQ679ET2fhMtxs3aVU6/B7vvaZknyaes77vVOmAj82Dsrdkf4RF5gJhk4a3xR/N7zEB0c01GvWec9RAyKETgiF8Pya3PNz2gLBA6AxU9ggMriG5FeJSgtLLfnXNGq/sqnTAHPP9D53N4g3xkDUeN1J0CGDegSaI68Q95sFFsxaQovOu+Xl2ZflBO8Bpm8rGNpBLZ4O1bkxYdPbdVeZZ2+zsWKVDh40OHWqP9a88AVU6ZPR88/nwt1nZrNLJBs5eA5XKusihM0Tca81LUyoeV51KcCjn2qzTI0QuHVp9ylazbEnFY6PzPwEJ+C/5TZYPAAAAAElFTkSuQmCC
[image4]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAYCAYAAAD3Va0xAAABGUlEQVR4Xu2TsWoCQRCGR7BRQRECYmkpCBZiIdgkWATsbJPeRhDyBNfaaKGVVlY2Yi15Ap/AvICdiI1NLEz+310ve3vkvKu9Dz5YdpbZmbk9kZioPMM9/NGuYcqIZ+GnEacrmDHOuCTgFJ7hN2x4w1c6cCneS3zk4Rz2Rd04EZXc5AO+WXs+qnAEi/AL7mDJiCfhTJ8LhDd19doRVVXPjYo8iaqYlQcyhDW9rsAj3MCc3mvCsV7/y20+vJWwjQW8wFe9x2pDz8ccLhMwERPyK0Wezw22xNbY4ouEmA+rYO91OwDeRQ19CwdWzIc9H5OCqKfAZHfnw7L53NN2QOPAAyxb+y4teJK/f4e/RdtzQsGnwH8vcD4xD8kvcTMzNIxbkGYAAAAASUVORK5CYII=
[image5]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAkAAAAZCAYAAADjRwSLAAAAk0lEQVR4XmNgGAWkAD4g9gRiWSgfRPsAsSRMAQ8QzwTiRiB+AsSTgHg6EJcD8TUgVgQp8gDidCDWB+JPQDwfiAWBeA8QvwViTZCiTKiCICD+DcQ2QMzIALEOZACITZwiGAC55SoQiyALIgNeID4MxEsZ0HQiA5DjQI4EeQAnQHYPTtAAxBeBWBhNHAVwMEACdQQCAD+RFscBahiuAAAAAElFTkSuQmCC
[image6]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACsAAAAXCAYAAACS5bYWAAACPElEQVR4Xu2WwUtVQRSHj6RQaIgYieTGaBO5CMRMUNwWogtXQgt3Ba0i0sCVLVoKkdCiha7ERW11IUKKImLrxI2EIkGB/4L6+725I/POnfOae4tHiz74uI8zc8+deXNm7hX5T31pgVd1sA40wVYdrMV9uCgFb/pLcLDv4LhuiNEFv8B7Kt4A++F7+AGOwCtVPdJIydMOV+EDFa+CiTir2Uh8Gm7CbnHJluBHcf9EKkXyPIJr4soxSg88yK4hvfAnHAxit+GRuKSpFMnDEtyBEyp+yWu4IvmN9VZcws4gdh1uiatt/mMpFM3D/p9ho4pXBsiBzhhx/RAuzwb8CtuCuEWZPI/F9ec+qoIJ2DCq4j6Z9RAdt7D6W3HCsjmBfSoerSfiJ6GT1XpIjDJ5rD+wMtjj7BrSAQ8ln6zWQ2KUyeMH+0TFzcFayay4hdXfihM/2Jcqbg6WO5E7UifzD+FO5o7+HWXymGXA8+6HuB2o4ZF2Cu8GsRvwm7g3kYcH+83sGiM1j8cck7/pmW4Ad8TtyvCAHoK/4EAQm4Pnkn8DelLzeHgKsM7DyVVoEHcwx2ZI+GHxHT6Fk3AfPpfqg/wFPIPr4pY3RkoeDzfWhhi5OOM9yR/OHr7LWT+Uv2NwheZhs24ISMnDGl8We5UqN25L/j1dBC4nP1b+FJbMbnY1GYOf4DXdkACXa0Hyn5dFYUm8ETfpWHlcwsapzJodI3AjDOtgCbjpeMwlffzz6HkFH+qGOnBL3NdW0kD/aS4AGQuEbViaCyQAAAAASUVORK5CYII=
[image7]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmwAAAAvCAYAAABexpbOAAAEzUlEQVR4Xu3dTaitUxgH8CUUUchXviJJbkQiUshADG4kSkQpAwyMCDG6wkBSkiKUDBhgQJLPIgzIxEQmDEiMUIqSfKz/Xe/rvnedvc85+5zjXPfe36+e9ruf991n7zN7Wh/PKgUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAtTuxxht9coNtrXFInwQAYGUH1ri7xj5d/t0aZ5VWyN3Z3Vurp0r7LgAAFpAC6uAulyLu5uH68Bq/Tu6tx0k1vuiTAADMt3+NZ/tkafm3J+//nlwfWuOYSRxd2vMX1ti3tJG6q4brWVIAPtAnAQBYKkXWS6WNpi3n/BpPl1aIbSttvdsjpRVrl9c4qsaxw+vPNc7b/qlSPihLR+5GX/YJAACWOqfGL32yk00C79U4qMYJNW4c8pcOueOH9+cO1w+XVtgdUHZ8bpYnShuZAwBgGZ/UeKVPTmQE7t7Spja3TPLXlVaQpeDLKNvovhonD9d55oLJvd5xNZ4rSzc6AAAw8Udp685mSSH1W41vh/hpcu/H4TUF2+2T/HeT629KmyKdtT5utNz3AwDs9VKQpcAapzR7GTnLRoMxfpjcy8hcZErz0Uk+69dGL5bWFiRTpfP8VeOOPgkAQJNCLdOh+/U3NtHXpW1MAABghitq3NMnN1kKxpU2PQAA/Cu9wU4tbarwsu7eRsu6raz/yg7KnCSwyML7bAC4v+z8uezevKm03z/K387pBBfXOHKSH11ddv105PNl4xryAgB7uNNL2xGZEaffazxe48qdnpjvlLJjYf6suH7Ho9tl3dcRpbW8OKm09WG3Th9YRnZVjv3L/ixt/dhtpf2GSNH5WGmF3AtDLlIc9vK/ZpRtV8pvmDbkBQCY69rhNTsaPyttpGqlZrJrNfYrG3dU3lKW9ipLj7JxYf9URqNSTMZhpY225ZintNgYZXNAWmukoEsD2zSuTTHaU7ABALulFEQ39MkVpGiaHtPUx6xO/+lXNm2B0cuIWaY8eylu+nVnabEx3TgwtsrIKFumSd8vbRSup2ADAHYbGd3K9OSZpfUOS5F1TWkFz9mlTS0+Wdq04qziay1SrD3UJ1chh7SnN1pcVOPB0qZucx0p9MbiLEdORf6PvsiLTMMuWpxutKxhG/8fAIC5UtBsq/FqjTeHGKcd0/j149KKtRRG06nH9Ui/skv65CpkavOuGq+VdrZnjo3K7/+8xss1vhrex6fDM3k2z/X+D7tEbToAADbEeHzSR6Xtutyoom1Xy5RrCqa1SPGaqcxtk1zW5Z02eb8aWS+YNXgAAOuSNWoxa+H+7iyFZxrXZtfqorI5IxsjpuvP1jK9munQtUwNAwDsNTIdOavlx0qeKe1g97RAGXfTPrzj9qql4Es/OAAA5sjmh3G93iIuHV6vK22kbUtpGzMWkQ0cHwyvAADMkYIro2SLSI+36Tq+jJJldC2tRBaRXapn9EkAAHaW9WvjyQmr1Z8A8X2Nt0s7vWERb5X/rjkxAMAeJeeQ3t4n58iZpCnOprKWbbVHa42y6/b1PgkAwHzvlMUOoF+P7LZNU9/N+j4AgD1CTnTIuaObIadIfNgnAQBYWZoCL7rTc1E5cWFrnwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYn38AhUOiCnft3X4AAAAASUVORK5CYII=
[image8]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmwAAAAvCAYAAABexpbOAAAEyElEQVR4Xu3dW6imUxgH8CWHyPkQCU0OKaUkjMih5AJFcjVFURRFiqlRSk3JhXIIEzcoSgqhnCPtKDmUUqREIXHFHYUc1t963/m+/drf3u/evmbMzO9XT3u96/1O7aunZ73rWaUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsDZ71rimxm6D+Xl6uca64SQAAOO8Obg+sMbzNY6v8UeN1xbfXpMkg5tKSw4BAFiF9TVOHczdVOPJbnxnjb+m7v0XSQQ3DicBAJjtqhpfDCery2t81o1Pq/Fzjf26671rHDmIVM9OKa16dkSNS7vxUp7pAgCAEX6scfJwcuCdMknq3i4tgXu2xoYam0tL2B4oLVHL8mnvm6nxtH1qvF5jj+ENAAAWS8Xs6bJ84pTK2Zc1TqqxV41Du/l7atxa44ru+pbSljtf6K7jq6nxUJZcV0oUAQB2eZtrHDecHOg3GyS5y1JoHFtaArdQ2tJnL8nbOd34rNIqcLPk8xaGkwAATCThynLoLLmfytq3XfzUzafC9mE3XihtaTP2r/FuadW6Phnbt7TkbpZ5bWQAANgppRq2XML0RGn3pyMuKm0DQmyp8Uk3Tn+177pxllE3l0kyN8tyCSMAwE5loSxemhzjqRo/DCe3sbdK27AAAMASsoNzYTi5jd1V4+LhJADASpJA9Dsh85B933ts3tKz7LzSepXlQf3dF9+eKcuNJ9a4usbZ3VyWI4/qxkeX9vxZPje91GbJ8mUqXNvTbWX1lUEAYBf3eGlJxPfddZYMb5/cnumQMnk4f6m4Y/LSf6QPWXqWPVrjzNKeD3tw0Stm+7jGGd343u5vrvvEJwnb56V9fjYCvFImuzun5Tm0PKe2PeU35/8NADDadTXeL603WfxW48LJ7bk5prSeZf2uyhtrHLboFa061j/EPy2nD3xaWmKWhCzSyLZP2PJMWJ/89bs1l6oSStgAgB1WqmrpTZaWFLOqU0NZphwe1TQdB01eulV2af4ynJxyQGlLpkvJb7q7tMTt8PLvhK1PgiRsAMBOaaG0BGdTadW1PBuWZdE3yiQBm4dU154bTo6QCtu53Tj90PL7phO2VN76ZdzlEra01FjL989TkrX+pAQAgNGyDJlEJsuhSYbyfNpLNS4rLTEaLl2uVb7n2uHkCO/V+KjGY2WywzK/NWd43t+N80xckrk0u824b3o77f+wS9SmAwBg1R4pbfdm9M1h49XSqlT5e3OZX9K2PWWH6KzD2VeSxPXPsvgM0hxhdcHU9RhJjLOjFQBgtPNLW6p8cTCfFhkxtvXGjuD6svxJB8u5r7TD2zdPzT00NR4rVcblDp4HANilpffb78PJEQ4ubbNCzgjt24fElVtfMd5avh8AYJeRylbal6x2eTeJWapz8Wtp54XmM5LIrUZ21n49nAQAYLFUyXI81GqkutYneRtKW1a9YXJ7tOzAzUHyAAAsI1WutAlZTZXt4dLeFznCK7tRP5jcHiXv31JaDzkAAFaQ47GyrDlGjtS6ZDCXKt3YY7V62bCQpr8AAIy0sbSjsraFVNfS1y7JHwAAI/UnO2wL62ucMJwEAGBlp9dYN5ycs/Rqy3IoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwJz9DadOrSPN7onUAAAAAElFTkSuQmCC
[image9]: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAXCAYAAAA/ZK6/AAAAxklEQVR4Xu3RLw9BURjH8WfDxuZPYDNBoMloio2NoOgiumKjkLwGb4CiCYqmqLpiUwWBovjee8+5zs5MFu5v++zuPM/Zc889VyTIPyWJNvJqHUEFHWT1Jp04lpjjih62GGCKOxr+btLCEGU8sEdK9XK4YKzWbvoooYsX6kbPqd8wMmpuEjhgg7CqOc81jvJ5o59vkwrifdMMMSyQ1k19nJouiHdDT1TRxMTouVNOYkwgRZyxw0qsY0XFu147zv/IIGQ3gvzKG7exHGm/doWYAAAAAElFTkSuQmCC
