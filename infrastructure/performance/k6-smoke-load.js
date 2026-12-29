import http from "k6/http";
import { check, sleep } from "k6";

/**
 * IdeaGPT API Smoke & Load Test (k6)
 *
 * Usage (staging only — never run against production without authorization):
 *   k6 run -e BASE_URL=https://staging-api.example.com infrastructure/performance/k6-smoke-load.js
 *
 * Optional authenticated endpoints:
 *   k6 run -e BASE_URL=https://staging-api.example.com -e AUTH_TOKEN=<jwt> infrastructure/performance/k6-smoke-load.js
 */

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const AUTH_TOKEN = __ENV.AUTH_TOKEN || "";

export const options = {
  stages: [
    { duration: "15s", target: 10 }, // warm-up
    { duration: "30s", target: 25 }, // steady expected load
    { duration: "15s", target: 0 },  // ramp down & recovery
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{endpoint:health_live}": ["p(95)<50", "p(99)<150"],
    "http_req_duration{endpoint:projects}": ["p(95)<400", "p(99)<1000"],
    "http_req_duration{endpoint:analytics}": ["p(95)<600", "p(99)<1500"],
  },
};

export default function () {
  const live = http.get(`${BASE_URL}/health/live`, {
    tags: { endpoint: "health_live" },
  });
  check(live, {
    "health/live 200": (r) => r.status === 200,
  });

  if (AUTH_TOKEN) {
    const headers = {
      Authorization: `Bearer ${AUTH_TOKEN}`,
      "Accept-Encoding": "gzip",
    };

    const projects = http.get(`${BASE_URL}/api/v1/projects?limit=20&offset=0`, {
      headers,
      tags: { endpoint: "projects" },
    });
    check(projects, {
      "projects 200": (r) => r.status === 200,
    });

    const analytics = http.get(`${BASE_URL}/api/v1/analytics?time_range=30d`, {
      headers,
      tags: { endpoint: "analytics" },
    });
    check(analytics, {
      "analytics 200": (r) => r.status === 200,
    });
  }

  sleep(0.5);
}
