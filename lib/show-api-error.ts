import { getErrorDisplayMessage } from '@/client-side.Commons/dataLayer/core/apiError';
import { GlobalAlert } from './global-alert';
import { GlobalToast } from './global-toast';

/**
 * The standard display of a failed API call that is not a form submit (row action, menu, toggle, delete...).
 * Each app shows it its own way (GlobalToast / GlobalAlert implementations), from the same call.
 * `fallback` names the action in the user's words ("Couldn't delete the role"); it is shown only when the
 * server sent no message. A server failure (5xx) gets "Support code: <traceId>" appended.
 */
export function ShowApiError(error: unknown, fallback: string): void {
  GlobalToast.ShowError(getErrorDisplayMessage(error, fallback));
}

/** Like [[ShowApiError]], but as an alert with a title (and an optional Retry) - for failures the user must notice. */
export function ShowApiErrorAlert(error: unknown, title: string, fallback: string, retry?: () => void, close?: () => void): void {
  GlobalAlert.ShowError(getErrorDisplayMessage(error, fallback), title, retry, close);
}
