export type CustomerAccount = {
  id: string;
  fullName: string;
  email: string;
};

export type AuthSessionData = {
  accessToken: string;
  csrfToken: string;
  customer: CustomerAccount;
};

export type AuthSessionState = {
  accessToken: string | null;
  csrfToken: string | null;
  customer: CustomerAccount | null;
};
