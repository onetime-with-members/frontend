import { describe, expect, it } from 'vitest';

import { middleware } from './middleware';
import { NextRequest } from 'next/server';

const eventPath = '/ko/events/view/team-meeting';
const productionOrigin = 'https://www.onetime-with-members.com';

describe('공유 링크 미들웨어', () => {
  it('www 없는 운영 주소로 접속하면 이벤트 경로와 쿼리를 유지해 www 주소로 이동한다.', async () => {
    const request = new NextRequest(
      `https://0.0.0.0:3000${eventPath}?src=share`,
      {
        headers: { 'x-forwarded-host': 'onetime-with-members.com' },
      },
    );

    const response = await middleware(request);

    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe(
      `${productionOrigin}${eventPath}?src=share`,
    );
  });

  it('운영 프록시를 거친 요청에서도 공유 링크에 공개 운영 주소와 이벤트 경로를 사용한다.', async () => {
    const request = new NextRequest(`https://0.0.0.0:3000${eventPath}`, {
      headers: { 'x-forwarded-host': 'www.onetime-with-members.com' },
    });

    const response = await middleware(request);

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-origin')).toBe(productionOrigin);
    expect(response.headers.get('x-pathname')).toBe(eventPath);
  });

  it('로컬 환경에서는 요청 주소를 유지한다.', async () => {
    const localOrigin = 'http://localhost:3000';
    const request = new NextRequest(`${localOrigin}${eventPath}`);

    const response = await middleware(request);

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-origin')).toBe(localOrigin);
  });
});
