const DEFAULT_LOGIN_ERROR_MESSAGE =
  'Unable to sign in. Please try again or contact an administrator.'

const loginErrorMessages: Record<string, string> = {
  Signin: 'Unable to sign in. Please try again.',
  OAuthSignin: 'Unable to start GitHub sign-in. Please try again.',
  OAuthCallback: 'GitHub sign-in could not be completed. Please try again.',
  OAuthCreateAccount: 'Unable to create your account. Please try again.',
  Callback: 'An error occurred during sign-in. Please try again.',
  OAuthAccountNotLinked:
    'This GitHub account is linked to a different sign-in method. Please use your original account.',
  SessionRequired: 'Please sign in to continue.',
  Default: DEFAULT_LOGIN_ERROR_MESSAGE,
  default: DEFAULT_LOGIN_ERROR_MESSAGE,
}

export const getLoginErrorMessage = (error: string | null): string | null => {
  if (!error) {
    return null
  }

  return Object.hasOwn(loginErrorMessages, error)
    ? loginErrorMessages[error]
    : DEFAULT_LOGIN_ERROR_MESSAGE
}
