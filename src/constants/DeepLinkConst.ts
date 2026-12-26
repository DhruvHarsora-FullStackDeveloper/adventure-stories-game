export const domain: string = "demoproject.page.link";

export const bundleId: string = "com.dateam.talehop";

export const scheme: string = "talehop://";

export const deepLinkPrefixes = [
  "talehop://",
  `${domain}//`,
  `https://${domain}`,
];

export enum DeepLink {
  // talehop://magic_link&lang=en&tenantId=austin-electrical-qqm76
  MagicLink = "magic_link",
  // talehop://forgot_password&lang=en&tenantId=austin-electrical-qqm76
  ForgotPassword = "forgot_password",
  // talehop://?toastMessage=<message content>
  ToastMessage = "toastMessage",
  // talehop://?signin
  SignIn = "signin",
  // talehop://?details
  Details = "details",
}

/**
 * Regex for deep links
 */
export const DeepLinkRegex = {
  SignIn: /^signin?$/,
  Details: /^(\d*)?details\/?(\d*)?$/,
};

export default DeepLink;
