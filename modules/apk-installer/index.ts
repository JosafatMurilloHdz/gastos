import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

export interface InstalledVersionInfo {
  versionName: string;
  versionCode: number;
}

interface ApkInstallerNativeModule {
  getInstalledVersion(): Promise<InstalledVersionInfo>;
  canRequestPackageInstalls(): Promise<boolean>;
  openUnknownSourcesSettings(): Promise<boolean>;
  computeFileSha256(filePath: string): Promise<string>;
  installApk(filePath: string): Promise<boolean>;
}

const nativeModule =
  Platform.OS === 'android'
    ? requireOptionalNativeModule<ApkInstallerNativeModule>('ApkInstaller')
    : null;

export const ApkInstaller = {
  /** True únicamente en builds nativos Android que incluyen el módulo. */
  isAvailable(): boolean {
    return Platform.OS === 'android' && nativeModule !== null;
  },

  async getInstalledVersion(): Promise<InstalledVersionInfo | null> {
    if (!nativeModule) return null;
    return nativeModule.getInstalledVersion();
  },

  async canRequestPackageInstalls(): Promise<boolean> {
    if (!nativeModule) return false;
    return nativeModule.canRequestPackageInstalls();
  },

  async openUnknownSourcesSettings(): Promise<boolean> {
    if (!nativeModule) {
      throw new Error('El módulo nativo de instalación no está disponible en este entorno.');
    }
    return nativeModule.openUnknownSourcesSettings();
  },

  async computeFileSha256(filePath: string): Promise<string> {
    if (!nativeModule) {
      throw new Error('El módulo nativo de verificación SHA-256 no está disponible.');
    }
    return nativeModule.computeFileSha256(filePath);
  },

  async installApk(filePath: string): Promise<boolean> {
    if (!nativeModule) {
      throw new Error('El módulo nativo de instalación no está disponible en este entorno.');
    }
    return nativeModule.installApk(filePath);
  },
};
