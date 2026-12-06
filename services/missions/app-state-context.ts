export interface IAppStateContext {
    GetIsAppActive: () => boolean
    GetIsAppInited: () => boolean
    SubscribeIsAppActive(listener: AppStateListener): () => void
}
export type AppStateListener = (isAppActive: boolean) => void;

export class AppStateContext {

    public static GetIsAppActive() {
        return AppStateContext.mInstance?.GetIsAppActive() ?? false;
    }
    public static GetIsAppInited() {
        return AppStateContext.mInstance?.GetIsAppInited() ?? false;
    }   
    public static SubscribeIsAppActive(listener: AppStateListener) {
        return AppStateContext.mInstance?.SubscribeIsAppActive(listener) ?? (() => {});
    }
    public static SetInstance(instance?: IAppStateContext) {
        AppStateContext.mInstance = instance;
    }
    protected static mInstance?: IAppStateContext;
}