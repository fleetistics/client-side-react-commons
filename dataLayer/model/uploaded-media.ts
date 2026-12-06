import type { InboundUploadedMediaDto, UploadedMediaDto } from "@/client-side.Commons/dataLayer/open-api"

// export type ServerInboundUploadedMedia = {
//     GroupKey?: number,
//     MediaType: number,
//     Url: string,
//     Guid: string
// }
// export type UploadedMedia = {
//     Id?: number,
//     GroupKey?: number,
//     MediaType: number,
//     Url: string,
//     PreviewUrl: string
// }
export type EditorUploadedMedia = UploadedMediaDto & {
    // **********************
    Guid: string // added in client side for just selected media
    FileObject?: any // the File picked from local disk, kept until it is uploaded; absent for media already on the server
    UploadedStatusId?: number
    // **********************
}
export type EditorUploadedMediasPack = {
    RemoveMediaIds?: number[],
    InsertMedias: InboundUploadedMediaDto[]
}
