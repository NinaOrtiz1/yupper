/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_DEMO_MODE?: string;
  readonly VITE_GOOGLE_PLAY_URL?: string;
  readonly VITE_GOOGLE_PLAY_DRIVER_URL?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_INSTAGRAM_URL?: string;
  readonly VITE_FACEBOOK_URL?: string;
  readonly VITE_X_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityServices {
  initialize(options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: { theme: 'outline'; size: 'large'; width: number; text: 'signin_with' },
  ): void;
}

interface Window {
  google?: {
    accounts: {
      id: GoogleIdentityServices;
    };
  };
}
