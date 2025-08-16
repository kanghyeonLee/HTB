import { getIronSession } from 'iron-session';
import type { SessionOptions } from 'iron-session';
import type { NextRequest, NextResponse } from 'next/server';
import type { NextApiRequest, NextApiResponse } from 'next';
// iron-session은 세션 데이터를 암호화하여 쿠키에 저장하는 방식
export interface SessionUser {
    username: string;
    role: string;
    isLoggedIn: boolean;
}

// Define session data interface
export interface SessionData {
    user?: SessionUser;
}

// Session configuration
export const sessionOptions: SessionOptions = {
    password:
        process.env.SESSION_SECRET ??
        '86060015409b3fccc0d1bf4a0e8e938739995cf170871b793fddfb6d54a36c22',
    cookieName: 'session',
    cookieOptions: {
        secure: false, // https가 아니어도 쿠키 전송 
        httpOnly: true, // 클라이언트 측 자바스크립트에서 쿠키 접근이 안됨 
        sameSite: 'lax', // CSRF 방지 
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
    },
};

// Get session for Next.js Edge middleware (works in middleware.ts)
export async function getEdgeSession(req: NextRequest) {
    const res = new Response();
    const session = await getIronSession<SessionData>(req, res, sessionOptions);
    return { session, res };
}

// Get session for API routes
export async function getApiSession(req: NextApiRequest, res: NextApiResponse) {
    return await getIronSession<SessionData>(req, res, sessionOptions);
}

// Helper function to check if user is authenticated (for middleware)
export async function isAuthenticated(req: NextRequest): Promise<boolean> {
    const { session } = await getEdgeSession(req);
    return !!session.user?.isLoggedIn; // true or false 
}

// Helper function to check if user is admin (for middleware)
export async function isAdmin(req: NextRequest): Promise<boolean> {
    const { session } = await getEdgeSession(req);
    return !!session.user?.isLoggedIn && session.user.role === 'admin';
}
