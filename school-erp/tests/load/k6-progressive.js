import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '10s', target: 50 },
    { duration: '10s', target: 100 },
    { duration: '10s', target: 250 },
    { duration: '10s', target: 500 },
    { duration: '10s', target: 1000 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  const routes = ['/login', '/student', '/admin', '/super-admin'];
  const route = routes[__VU % routes.length];
  const res = http.get(`${BASE_URL}${route}`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.2);
}
