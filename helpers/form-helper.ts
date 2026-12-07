import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getErrorDisplayMessage, getFieldErrors } from "@/client-side.Commons/dataLayer/core/apiError";
import type { EditorUploadedMedia } from "@/client-side.Commons/dataLayer/model/uploaded-media";
import type { InboundUploadedMediaDto } from "@/client-side.Commons/dataLayer/open-api";

/**
 * Shows a failed submit on the form; react-hook-form clears it on the next submit.
 * With `fields` (a list of form fields named like the server DTO properties, or a server-name -> form-field map),
 * each server field error (`errors` of the ProblemDetails) goes next to its field. When none could be placed, the
 * whole error is one form-level message (read it with <FormError>): the server's own text, else `title`.
 */
export function ParseFormException<TFieldValues extends FieldValues>(
    setError: UseFormSetError<TFieldValues>,
    error: unknown,
    title: string,
    fields?: Partial<Record<string, Path<TFieldValues>>> | readonly Path<TFieldValues>[]
): void {
    const map: Partial<Record<string, Path<TFieldValues>>> = Array.isArray(fields)
        ? Object.fromEntries(fields.map((f) => [f, f]))
        : ((fields as Partial<Record<string, Path<TFieldValues>>> | undefined) ?? {});
    let placed = false;
    for (const [serverField, messages] of Object.entries(getFieldErrors(error))) {
        const formField = map[serverField];
        if (formField && messages[0]) {
            setError(formField, { type: "server", message: messages[0] });
            placed = true;
        }
    }
    if (!placed) setError("root.server" as Path<TFieldValues>, { type: "server", message: getErrorDisplayMessage(error, title) });
}

export function BuildFormPatchValue<TPatch extends Record<string, unknown>>(
    values: Record<string, unknown> | null | undefined,
    dirtyFields: Record<string, unknown> | null | undefined
): TPatch | undefined {
    // An absent entity (optional section of a form) has nothing to patch.
    if (!values) return undefined;
    const patch = {} as TPatch;
    const patchRecord = patch as Record<string, unknown>;
    let wasPatched = false;
    // No dirty fields (react-hook-form leaves the section out until something changes) - only medias can still patch.
    for (const field of Object.keys(dirtyFields ?? {})) {
        if (field === 'Medias') continue; // Skip the Medias field, handled separately below
        patchRecord[field] = values[field];
        wasPatched = true;
    }

    if (Array.isArray(values['Medias']) && values['Medias'].length > 0) {
        values['Medias'].forEach((media: EditorUploadedMedia) => {
            if (media.PreviewUrl == '**Deleted**') {
                if (media.Id != null && media.Id > 0) {
                    if (!patchRecord['RemoveMediaIds']) {
                        patchRecord['RemoveMediaIds'] = [];
                    }
                    (patchRecord['RemoveMediaIds'] as number[]).push(media.Id);
                    wasPatched = true;
                }
            }
            else if (media.Id == -1) {
                if (!patchRecord['InsertMedias']) {
                    patchRecord['InsertMedias'] = [];
                }
                (patchRecord['InsertMedias'] as InboundUploadedMediaDto[]).push({
                    Guid: media.Guid,
                    Url: media.Url,
                    MediaType: media.MediaType,
                    GroupKey: media.GroupKey
                });
                wasPatched = true;
            }
        });
    }
    if (!wasPatched) return undefined;
    else return patch;
}

// The medias picked from local disk that still have to be uploaded: new (no Id), not removed again, holding their file.
// Once uploaded, set Url on the media with the matching Guid so BuildFormPatchValue sends it as InsertMedias.
export function BuildMediasToUpload(values: Record<string, unknown> | null | undefined): EditorUploadedMedia[] {
    const medias = values?.['Medias'];
    if (!Array.isArray(medias)) return [];
    return (medias as EditorUploadedMedia[]).filter(media =>
        media.Id == null && media.PreviewUrl != '**Deleted**' && media.FileObject != null && media.UploadedStatusId !== 1);
}

export function ResetForm(values: any | null | undefined, getValues: () => Record<string, unknown>, reset: (values: Record<string, unknown>, options?: { keepErrors?: boolean, keepDirty?: boolean, keepDirtyValues?: boolean }) => void): void {
    if (!values) return;
    const baseline = { ...values };
    for (const field of Object.keys(getValues())) if (!(field in baseline)) baseline[field] = undefined;
    reset(baseline, { keepErrors: false, keepDirty: false, keepDirtyValues: false });
}
