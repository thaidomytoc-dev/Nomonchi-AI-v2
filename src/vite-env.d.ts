/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare global {
  interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
      outcome: 'accepted' | 'dismissed';
      platform: string;
    }>;
    prompt(): Promise<void>;
  }

  interface Window {
    openNomonchiInstallModal?: () => void;
    closeNomonchiInstallModal?: () => void;
    showToast?: (message: string, type?: string) => void;
  }
}

export {};
