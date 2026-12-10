import type { MissionDetailsDto } from '@/client-side.Commons/dataLayer/open-api';
import type { EditorUploadedMedia } from '@/client-side.Commons/dataLayer/model/uploaded-media';
import { MissionMediaGroupKey } from './mission-const';

/** MissionDetailsDto for editing: Medias is the flat list MediaSelector and BuildFormPatchValue work with. */
export type EditMissionDetails = Omit<MissionDetailsDto, 'Medias'> & {
    Medias: EditorUploadedMedia[];
};

export class EditMissionDetailsHelper {
    public static PrepareToEdit(details?: MissionDetailsDto | null): EditMissionDetails {
        const { Medias, ...rest } = details ?? { RequirePhotoId: false };
        const medias: EditorUploadedMedia[] = [];
        for (const missionMedia of Medias ?? []) {
            const media = missionMedia.Media;
            if (!media) continue;
            medias.push({
                Id: missionMedia.UploadedMediaId ?? media.Id,
                GroupKey: missionMedia.GroupKey ?? MissionMediaGroupKey.SuspectPhoto,
                MediaType: media.MediaType ?? 0,
                Url: media.Url ?? '',
                PreviewUrl: media.PreviewUrl ?? media.Url ?? '',
                Guid: '', // only media picked on this device has a client-side guid
            });
        }
        return { ...rest, Medias: medias };
    }
}
