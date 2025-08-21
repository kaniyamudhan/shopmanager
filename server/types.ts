// Express session type augmentation
declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}

// Express request type augmentation  
declare global {
  namespace Express {
    interface Request {
      session: import('express-session').Session & Partial<import('express-session').SessionData>;
    }
  }
}

export {};