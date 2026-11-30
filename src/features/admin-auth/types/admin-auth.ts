export type AdministratorAccount = {
  id: string;
  fullName: string;
  email: string;
  role: 'administrator';
  permissions: string[];
};

export type AdminAuthChallenge = {
  challengeToken: string;
  purpose: 'registration' | 'login';
  email: string;
  administrator?: AdministratorAccount;
};

export type AdminAuthSessionData = {
  accessToken: string;
  csrfToken: string;
  administrator: AdministratorAccount;
};

export type AdminAuthSessionState = AdminAuthSessionData | null;
