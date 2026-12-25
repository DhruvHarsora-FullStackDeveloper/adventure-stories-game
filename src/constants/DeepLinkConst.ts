export const domain: string = "demoproject.page.link";

export const bundleId: string = "com.dateam.demoproject";

export const scheme: string = "demoproject://";

export const deepLinkPrefixes = [
  "demoproject://",
  `${domain}//`,
  `https://${domain}`,
];

export enum DeepLink {
  // demoproject://magic_link&lang=en&tenantId=austin-electrical-qqm76
  MagicLink = "magic_link",
  // demoproject://forgot_password&lang=en&tenantId=austin-electrical-qqm76
  ForgotPassword = "forgot_password",
  // demoproject://?toastMessage=<message content>
  ToastMessage = "toastMessage",
  // demoproject://?signin
  SignIn = "signin",
  // demoproject://?details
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
