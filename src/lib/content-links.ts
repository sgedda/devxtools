export interface ContentLink {
  title: string;
  url: string;
  type: 'comparison' | 'guide';
}

const comparisons: Array<{ title: string; url: string; tools: string[] }> = [
  {
    title: "MSW vs Nock",
    url: "/comparisons/msw-vs-nock/",
    tools: ["msw", "nock"]
  },
  {
    title: "MSW vs Nock vs Polly.js",
    url: "/comparisons/msw-vs-nock-vs-polly/",
    tools: ["msw", "nock", "pollyjs"]
  },
  {
    title: "Postman vs Insomnia vs REST Client",
    url: "/comparisons/postman-vs-insomnia-vs-rest-client/",
    tools: ["postman", "insomnia"]
  }
];

const guides: Array<{ title: string; url: string; tools: string[] }> = [
  {
    title: "Postman alternatives",
    url: "/api-development/postman-alternatives/",
    tools: ["postman"]
  },
  {
    title: "MSW vs Nock vs Polly.js",
    url: "/comparisons/msw-vs-nock-vs-polly/",
    tools: ["msw", "nock", "pollyjs"]
  },
  {
    title: "Spec-First Mocking with Prism and OpenAPI",
    url: "/guides/openapi-mock-server-prism/",
    tools: ["prism"]
  },
  {
    title: "Mocking APIs in React Native with Mockifyer",
    url: "/guides/mock-api-react-native/",
    tools: ["mockifyer"]
  },
  {
    title: "WanderWeird: Tracing a Multi-Service Expo App with Mockifyer",
    url: "/guides/wanderweird-mockifyer-demo/",
    tools: ["mockifyer"]
  },
  {
    title: "Realistic Test Data with Faker and Factories",
    url: "/guides/faker-js-test-data-factories/",
    tools: ["faker", "fishery"]
  },
  {
    title: "Keeping Mocks Honest with Pact",
    url: "/guides/pact-contract-testing-javascript/",
    tools: ["pact"]
  },
  {
    title: "MCP Servers for API Testing and Mocking",
    url: "/guides/mcp-servers-api-testing/",
    tools: ["playwright", "postman", "mockoon", "k6", "appium", "mockifyer"]
  },
  {
    title: "Hermes Agent Tutorial for Playwright E2E Testing",
    url: "/guides/hermes-agent-tutorial/",
    tools: ["playwright", "msw"]
  },
  {
    title: "Set Up Playwright MCP for Test Agents",
    url: "/guides/playwright-mcp/",
    tools: ["playwright", "msw"]
  },
  {
    title: "Using AI Agents in API and E2E Testing",
    url: "/guides/ai-agents-for-testing/",
    tools: ["playwright", "postman", "mockoon", "k6"]
  },
  {
    title: "Keploy and Mockifyer: When to Use Which",
    url: "/guides/keploy-and-mockifyer/",
    tools: ["keploy", "mockifyer"]
  },
  {
    title: "React Native E2E Tests with Maestro and Playwright on Expo",
    url: "/guides/react-native-e2e-maestro-playwright/",
    tools: ["maestro", "playwright", "detox"]
  }
];

export function getToolContentLinks(toolSlug: string): { comparisons: ContentLink[]; guides: ContentLink[] } {
  const toolComparisons = comparisons
    .filter(comp => comp.tools.includes(toolSlug))
    .map(comp => ({
      title: comp.title,
      url: comp.url,
      type: 'comparison' as const
    }));

  const toolGuides = guides
    .filter(guide => guide.tools.includes(toolSlug))
    .map(guide => ({
      title: guide.title,
      url: guide.url,
      type: 'guide' as const
    }));

  return {
    comparisons: toolComparisons,
    guides: toolGuides
  };
}
